import { test, expect } from '@playwright/test';
const HomePage = require('../pages/HomePage');
const ProductPage = require('../pages/ProductPage');
const CartPage = require('../pages/CartPage');
const CheckoutPage = require('../pages/CheckoutPage');
const OrderHistoryPage = require('../pages/OrderHistoryPage');
const LoginPage = require('../pages/LoginPage');
const SignupPage = require('../pages/SignupPage');

test.beforeEach(async ({ page }) => {
    // Block Google ads and common ad networks
    await page.route('**/*doubleclick*', route => route.abort());
    await page.route('**/*.seedtag*', route => route.abort());
    await page.route('**/*google_vignette*', route => route.abort());
    await page.route('**/ads/**', route => route.abort());
});

test.describe('AutomationExercise E2E Tests', () => {
    test('E2E01: Complete purchase flow - Search, Add to Cart, Checkout, Verify Order History', async ({ page }) => {
        const homePage = new HomePage(page);
        const productPage = new ProductPage(page);
        const cartPage = new CartPage(page);
        const checkoutPage = new CheckoutPage(page);
        const orderHistoryPage = new OrderHistoryPage(page);
        const loginPage = new LoginPage(page);

        // Login first (assuming user exists)
        await loginPage.navigate();
        await loginPage.login('TestJD@gmail.com', 'Test@1234');
        await loginPage.expectSuccessfulLogin('Jane Doe');

        // Step 1: Search for a product
        await homePage.navigate();
        await homePage.searchProduct('Blue Top');
        await homePage.verifySearchResults('Blue Top');

        // Step 2: Open the product from search results
        await homePage.openFirstProduct();

        // Step 3: Add the product to the cart
        await productPage.verifyProductDetails('Blue Top', 'Rs. 500');
        await productPage.setQuantity('2');
        await productPage.addToCart();
        await productPage.viewCart();

        // Step 4: Proceed to checkout
        await cartPage.verifyCartItem('Blue Top', '2', 'Rs. 500');
        await cartPage.verifyTotalAmount('Rs. 1000');
        await cartPage.proceedToCheckout();

        // Step 5: Place the order
        await checkoutPage.verifyCheckoutPage();
        await checkoutPage.enterComment('Test order comment');
        await checkoutPage.placeOrder();
        await checkoutPage.enterPaymentDetails('Test User', '4111111111111111', '123', '12', '2025');
        await checkoutPage.confirmPayment();
        await checkoutPage.verifyOrderPlaced();
        await checkoutPage.continueShopping();

        // Step 6: Verify the order appears in Order History
        await orderHistoryPage.navigateToOrderHistory();
        await orderHistoryPage.verifyOrderInHistory('1', 'Rs. 1000'); // Assuming order ID and amount
    });

    test('E2E03: Add multiple products and validate totals', async ({ page }) => {
        const homePage = new HomePage(page);
        const productPage = new ProductPage(page);
        const cartPage = new CartPage(page);
        const loginPage = new LoginPage(page);

        // Login
        await loginPage.navigate();
        await loginPage.login('TestJD@gmail.com', 'Test@1234');
        await loginPage.expectSuccessfulLogin('Jane Doe');

        // Add first product
        await homePage.navigate();
        await homePage.searchProduct('Blue Top');
        await homePage.openFirstProduct();
        await productPage.setQuantity('1');
        await productPage.addToCart();
        await productPage.viewCart();

        // Add second product
        await page.goto('https://automationexercise.com/');
        await homePage.searchProduct('Men Tshirt');
        await homePage.openFirstProduct();
        await productPage.setQuantity('1');
        await productPage.addToCart();
        await productPage.viewCart();

        // Verify cart
        await cartPage.verifyCartItem('Blue Top', '1', 'Rs. 500');
        await cartPage.verifyCartItem('Men Tshirt', '1', 'Rs. 400');
        await cartPage.verifyTotalAmount('Rs. 900');
    });

    test('E2E04: Negative search', async ({ page }) => {
        const homePage = new HomePage(page);

        // Negative search
        await homePage.navigate();
        await homePage.searchProduct('nonexistentproduct12345');
        await expect(page.locator('.features_items .col-sm-4')).toHaveCount(0);
    });

    test('API01: Product list API', async ({ request }) => {
        const response = await request.get('https://automationexercise.com/api/productsList');
        expect(response.ok()).toBeTruthy();
        const data = await response.json();
        expect(data.responseCode).toBe(200);
        expect(data.products).toBeDefined();
        expect(data.products.length).toBeGreaterThan(0);
    });

    test('API03: Order creation API', async ({ request }) => {
        // This might require authentication, simplified example
        const response = await request.post('https://automationexercise.com/api/createAccount', {
            data: {
                name: 'Test User',
                email: 'test@example.com',
                password: 'Test@1234',
                title: 'Mr',
                birth_date: '10',
                birth_month: 'April',
                birth_year: '1990',
                firstname: 'Test',
                lastname: 'User',
                company: 'Test Company',
                address1: '123 Test St',
                address2: 'Apt 4',
                country: 'United States',
                state: 'Test State',
                city: 'Test City',
                zipcode: '12345',
                mobile_number: '1234567890'
            }
        });
        const data = await response.json();
        expect(data.responseCode).toBe(201);
        expect(data.message).toContain('User created');
    });
});