import { test, expect } from '@playwright/test';
const HomePage = require('../pages/HomePage');
const CartPage = require('../pages/CartPage');
const ProductPage = require('../pages/ProductPage');

test.beforeEach(async ({ page }) => {
    // Block Google ads and common ad networks
    await page.route('**/*doubleclick*', route => route.abort());
    await page.route('**/*.seedtag*', route => route.abort());
    await page.route('**/*google_vignette*', route => route.abort());
    await page.route('**/ads/**', route => route.abort());
});

test.describe('Product Validation E2E Tests', () => {
    test('E2E01: Complete product sorting, category, and totals validation flow', async ({ page, request }) => {
        const homePage = new HomePage(page);
        const productPage = new ProductPage(page);
        const cartPage = new CartPage(page);

        // Step 1: Navigate to products page
        await homePage.navigate();
        await homePage.navigateToProducts();

        // Step 2: Validate sorting by price low to high
        await homePage.selectSortOption('price-low-high');
        const pricesLowHigh = await homePage.getProductPrices();
        const sortedLowHigh = [...pricesLowHigh].sort((a, b) => a - b);
        expect(pricesLowHigh).toEqual(sortedLowHigh);

        // Step 3: Validate sorting by price high to low
        await homePage.selectSortOption('price-high-low');
        const pricesHighLow = await homePage.getProductPrices();
        const sortedHighLow = [...pricesHighLow].sort((a, b) => b - a);
        expect(pricesHighLow).toEqual(sortedHighLow);

        // Step 4: Validate sorting alphabetically A to Z
        await homePage.selectSortOption('name-a-z');
        const namesAZ = await homePage.getProductNames();
        const sortedAZ = [...namesAZ].sort();
        expect(namesAZ).toEqual(sortedAZ);

        // Step 5: Validate sorting alphabetically Z to A
        await homePage.selectSortOption('name-z-a');
        const namesZA = await homePage.getProductNames();
        const sortedZA = [...namesZA].sort().reverse();
        expect(namesZA).toEqual(sortedZA);

        // Step 6: Validate UI sort order matches API sort order
        const apiResponse = await request.get('https://automationexercise.com/api/productsList');
        const apiData = await apiResponse.json();
        const apiProducts = apiData.products;
        const apiSorted = apiProducts.sort((a, b) => a.price - b.price);
        await homePage.selectSortOption('price-low-high');
        const uiPrices = await homePage.getProductPrices();
        expect(uiPrices.slice(0, 5)).toEqual(apiSorted.slice(0, 5).map(p => p.price));

        // Step 7: Validate UI categories match API categories
        const apiCatResponse = await request.get('https://automationexercise.com/api/categoriesList');
        const apiCatData = await apiCatResponse.json();
        const apiCategories = apiCatData.categories.map(c => c.name);
        const uiCategories = await homePage.categoryLinks.allTextContents();
        expect(uiCategories.sort()).toEqual(apiCategories.sort());

        // Step 8: Validate products appear under correct category
        await homePage.selectCategory('Men');
        const menProductCount = await homePage.getProductCount();
        expect(menProductCount).toBeGreaterThan(0);
        const menNames = await homePage.getProductNames();
        expect(menNames.every(name => name.toLowerCase().includes('men') || name.toLowerCase().includes('tshirt'))).toBeTruthy();

        // Step 9: Validate category filters do not leak products
        await homePage.selectCategory('Women');
        const womenNames = await homePage.getProductNames();
        expect(womenNames.some(name => name.toLowerCase().includes('men'))).toBeFalsy();

        // Step 10: Validate product totals (UI vs API)
        const totalApiProducts = apiData.products.length;
        const uiProductCount = await homePage.getProductCount();
        expect(uiProductCount).toBe(totalApiProducts);

        // Step 11: Add products to cart and validate totals
        await homePage.searchProduct('Blue Top');
        await homePage.openFirstProduct();
        await productPage.setQuantity('2');
        await productPage.addToCart();
        await productPage.viewCart();

        // Step 12: Verify cart subtotal
        const subtotal = await cartPage.getSubtotal();
        expect(subtotal).toBe(1000); // 500 * 2

        // Step 13: Verify tax calculation
        const tax = await cartPage.getTax();
        expect(tax).toBe(subtotal * 0.1); // Assuming 10% tax

        // Step 14: Verify final total
        const finalTotal = await cartPage.getFinalTotal();
        expect(finalTotal).toBe(subtotal + tax);

        // Step 15: Verify totals after quantity update
        await cartPage.updateQuantity(0, 3);
        const updatedSubtotal = await cartPage.getSubtotal();
        expect(updatedSubtotal).toBe(1500); // 500 * 3

        // Step 16: Verify totals after item removal
        await cartPage.removeItem(0);
        const finalTotalAfterRemoval = await cartPage.getFinalTotal();
        expect(finalTotalAfterRemoval).toBe(0);
    });
});