const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

// Home Page Object Model
class HomePage extends BasePage {
    constructor(page) {
        super(page);
        this.searchInput = page.locator('input[id="search_product"]');
        this.searchButton = page.locator('button[id="submit_search"]');
        this.searchResults = page.locator('.features_items .col-sm-4');
        this.productNames = page.locator('.productinfo p');
        this.productsLink = page.locator('a[href="/products"]');
        this.categoryLinks = page.locator('.left-sidebar .panel-group .panel .panel-heading a');
        this.sortDropdown = page.locator('select[id="sort"]');
        this.productItems = page.locator('.features_items .col-sm-4');
        this.productPrices = page.locator('.productinfo .price');
        this.productTitles = page.locator('.productinfo p');
    }

    /**
     * Navigate to home page
     */
    async navigate() {
        await this.navigateHome();
    }

    /**
     * Navigate to products page
     */
    async navigateToProducts() {
        await this.clickAndWait(this.productsLink, true);
        await this.waitForLoadState('networkidle');
    }

    /**
     * Filter products by category
     */
    async selectCategory(categoryName) {
        const categoryLink = this.categoryLinks.filter({ hasText: categoryName });
        await this.clickAndWait(categoryLink);
        await this.waitForLoadState('networkidle');
    }

    /**
     * Sort products by option
     */
    async selectSortOption(sortOption) {
        await this.sortDropdown.selectOption(sortOption);
        await this.waitForLoadState('networkidle');
    }

    /**
     * Search for product by name
     */
    async searchProduct(productName) {
        await this.searchInput.fill(productName);
        await this.clickAndWait(this.searchButton);
        await this.waitForLoadState('networkidle');
    }

    /**
     * Verify search results contain expected product
     */
    async verifySearchResults(expectedProduct) {
        await this.assertVisible(this.searchResults.first(), 'Search results');
        const productTexts = await this.productNames.allTextContents();
        const found = productTexts.some(text => text.toLowerCase().includes(expectedProduct.toLowerCase()));
        expect(found).toBeTruthy();
    }

    /**
     * Click on first search result product
     */
    async openFirstProduct() {
        await this.clickAndWait(this.searchResults.first().locator('a'), true);
    }

    /**
     * Get all product names from current page
     */
    async getProductNames() {
        return await this.productTitles.allTextContents();
    }

    /**
     * Get all product prices from current page
     */
    async getProductPrices() {
        const priceTexts = await this.productPrices.allTextContents();
        return priceTexts.map(price => parseFloat(price.replace('Rs. ', '')));
    }

    /**
     * Get total number of products on page
     */
    async getProductCount() {
        return await this.productItems.count();
    }
}

module.exports = HomePage;