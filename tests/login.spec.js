import { test, expect } from '@playwright/test';
const LoginPage = require('../pages/LoginPage');

test.describe('User Login Tests', () => {
    test('TC01: Verify that user can login successfully with valid credentials', async ({ page }) => {
        const email = 'TestJD@gmail.com';
        const password = 'Test@1234';
        const username = 'Jane Doe';
        const loginPage = new LoginPage(page);
        await loginPage.navigate();
        await loginPage.login(email, password);
        await loginPage.expectSuccessfulLogin(username);        
    });
     test('TC02: Verify that user cannot login with invalid credentials', async ({ page }) => {
        const email = 'invalid@example.com';
        const password = 'invalidpassword';
        const loginPage = new LoginPage(page);
        await loginPage.navigate();
        await loginPage.login(email, password);
        await loginPage.expectInvalidLogin();

    });

    test('TC03: Verify user login via API', async ({ request }) => {
        const formData = new URLSearchParams();
        formData.append('email', 'TestJD@gmail.com');
        formData.append('password', 'Test@1234');

        const response = await request.post('https://automationexercise.com/api/verifyLogin', {
            data: formData.toString(),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
        const data = await response.json();
        expect(data.responseCode).toBe(200);
        expect(data.message).toContain('User exists');
    });
});