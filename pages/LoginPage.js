const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

// Login Page Object Model
class LoginPage extends BasePage {
    constructor(page) {
        super(page);
        // Page-specific locators (camelCase naming convention)
        this.loginMessage = page.locator('h2:has-text("Login to your account")');
        this.emailInput = page.locator('input[data-qa="login-email"]');
        this.passwordInput = page.locator('input[data-qa="login-password"]');
        this.loginButton = page.locator('button[data-qa="login-button"]');
        this.loggedInUser = page.locator('a:has-text("Logged in as")');
        this.errorMessage = page.locator('p:has-text("Your email or password is incorrect!")');
        this.signupLoginLink = page.locator('a:has-text("Signup / Login")');
    }

    async navigate() {
        await this.navigateHome();
        await this.clickAndWait(this.signupLoginLink);
        await this.waitForElement(this.loginMessage);
    }

    /**
     * TC01: Login with valid credentials
     */
    async login(email, password) {
        await this.waitForElement(this.emailInput);
        await this.emailInput.fill(email);
        await this.passwordInput.fill(password);
        await this.clickAndWait(this.loginButton, false);
        await this.waitForLoadState('networkidle');
    }

    /**
     * Verification: User successfully logged in
     */
    async verifySuccessfulLogin(username) {
        const loggedInUserLocator = this.page.locator(`a:has-text("Logged in as ${username}")`);
        await this.assertVisible(loggedInUserLocator, `User logged in as ${username}`);
    }

    /**
     * Verification: Invalid login error message displayed
     */
    async verifyInvalidLogin() {
        await this.assertVisible(this.errorMessage, 'Invalid login error message');
    }
}
module.exports = LoginPage;