import { test, expect } from '@playwright/test';
const SignupPage = require('../pages/SignupPage');
const LoginPage = require('../pages/LoginPage');

test.beforeEach(async ({ page }) => {
  // Block Google ads and common ad networks
  await page.route('**/*doubleclick*', route => route.abort());
  await page.route('**/*.seedtag*', route => route.abort());
  await page.route('**/*google_vignette*', route => route.abort());
  await page.route('**/ads/**', route => route.abort());

  // Then navigate
    await page.goto('https://automationexercise.com/login');
});

test.describe('User Registration Tests', () => {
    test('TC01: Verify that user can register successfully', async ({ page }) => {
        const title = 'Mr';
        const name = 'Jane Doe';
        const email = `TestJD@gmail.com`;
        const password = 'Test@1234';
        const day = '10';
        const month = 'April';
        const year = '1990';
        const newsletter = true;
        const offers = false;
        const signupPage = new SignupPage(page);
        await signupPage.navigate();
        await signupPage.enterSignupDetails(name, email);
        await signupPage.fillAccountInformation(title, password, day, month, year, newsletter, offers);
        await signupPage.fillAddressInformation('Test', 'User', 'Test Company', '123 Test St', 'Apt 4', 'United States', 'Test State', 'Test City', '12345', '1234567890');
        await signupPage.submitRegistration();
        await signupPage.verifyAccountCreation();
    }); 

    test('TC02: Verify that user cannot register with wrong email format', async ({page}) =>  {
        const name = 'Test User';
        const email = 'invalidemail';
        const signupPage = new SignupPage(page);
        await signupPage.navigate();
        await signupPage.enterSignupDetails(name, email);
        await signupPage.expectInvalidEmailValidation();

    });

    test('TC03: Verify that user can register via UI and verify/clean up via API', async ({ page, request }) => {
        // Generate unique credentials for this test run
        const timestamp = Date.now();
        const name = `AutoTest User ${timestamp}`;
        const email = `autotest_${timestamp}@automationexercise.com`;
        const password = 'Test@1234';
        const title = 'Mrs';
        const day = '15';
        const month = 'May';
        const year = '1995';
        const newsletter = true;
        const offers = true;

        const signupPage = new SignupPage(page);

        // Step 1: Register user via UI
        await signupPage.navigate();
        await signupPage.enterSignupDetails(name, email);
        await signupPage.fillAccountInformation(title, password, day, month, year, newsletter, offers);
        await signupPage.fillAddressInformation('Auto', 'Test', 'AutoTest Company', '456 Auto St', 'Suite 100', 'United States', 'Auto State', 'Auto City', '54321', '9876543210');
        await signupPage.submitRegistration();
        await signupPage.verifyAccountCreation();

        // Step 2: Verify registration via API
        const verifyFormData = new URLSearchParams();
        verifyFormData.append('email', email);
        verifyFormData.append('password', password);

        const verifyResponse = await request.post('https://automationexercise.com/api/verifyLogin', {
            data: verifyFormData.toString(),
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        const verifyData = await verifyResponse.json();
        console.log('Verify API Response:', verifyData);
        expect(verifyData.responseCode).toBe(200);
        expect(verifyData.message).toContain('User exists');

        // Step 3: Clean up - Delete user via API
        const deleteFormData = new URLSearchParams();
        deleteFormData.append('email', email);
        deleteFormData.append('password', password);

        const deleteResponse = await request.delete('https://automationexercise.com/api/deleteAccount', {
            data: deleteFormData.toString(),
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        const deleteData = await deleteResponse.json();
        console.log('Delete API Response:', deleteData);
        expect(deleteData.responseCode).toBe(200);
        expect(deleteData.message).toContain('Account deleted');
    });

    test('TC04: Register → Login → Logout flow', async ({ page }) => {
        const signupPage = new SignupPage(page);
        const loginPage = new LoginPage(page);

        // Register
        const timestamp = Date.now();
        const name = `TestUser${timestamp}`;
        const email = `testuser${timestamp}@example.com`;
        await signupPage.navigate();
        await signupPage.enterSignupDetails(name, email);
        await signupPage.fillAccountInformation('Mr', 'Test@1234', '10', 'April', '1990', true, false);
        await signupPage.fillAddressInformation('Test', 'User', 'Test Company', '123 Test St', 'Apt 4', 'United States', 'Test State', 'Test City', '12345', '1234567890');
        await signupPage.submitRegistration();
        await signupPage.verifyAccountCreation();

        // Login
        await loginPage.navigate();
        await loginPage.login(email, 'Test@1234');
        await loginPage.expectSuccessfulLogin(name);

        // Logout
        await page.click('a:has-text("Logout")');
        await expect(page.locator('h2:has-text("Login to your account")')).toBeVisible();
    });
}); 

