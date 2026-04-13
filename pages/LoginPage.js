import { Page, Locator, expect } from '@playwright/test';
//Login Page Object Model
class LoginPage {
    constructor(page) {     
        this.page = page;
        this.loginmessage = page.locator('h2:has-text("Login to your account")');
        this.EmailInput = page.locator('input[data-qa="login-email"]');
        this.PasswordInput = page.locator('input[data-qa="login-password"]');
        this.LoginButton = page.locator('button[data-qa="login-button"]');
        this.loggedInUser = page.locator('a:has-text("Logged in as")');
        this.errorMessage = page.locator('p:has-text("Your email or password is incorrect!")');
    } 

    async navigate() {
        await this.page.goto('https://automationexercise.com/', { waitUntil: 'domcontentloaded' });
        await this.page.click('a:has-text("Signup / Login")');
    }       
    async login(email, password) {
        await this.loginmessage.waitFor({ state: 'visible' });
        await expect(this.loginmessage).toBeVisible();
        await this.EmailInput.fill(email);
        await this.PasswordInput.fill(password);
        await this.LoginButton.click();
    }

    async expectInvalidLogin() {
        const errorMessage = this.page.locator('p:has-text("Your email or password is incorrect!")');
        await expect(errorMessage).toBeVisible();
    }
    async expectSuccessfulLogin(username) {
        const loggedInUser = this.page.locator(`a:has-text("Logged in as ${username}")`);
        await expect(loggedInUser).toBeVisible();
    }       
}
module.exports = LoginPage;