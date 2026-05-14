const { expect } = require('@playwright/test');

/**
 * BasePage - Base class for all Page Object Models
 * Provides common functionality: navigation, waits, ad blocking, assertions
 */
class BasePage {
    constructor(page) {
        this.page = page;
        this.baseUrl = 'https://automationexercise.com';
        this.shortWait = 5000;    // 5 seconds for UI elements
        this.mediumWait = 15000;  // 15 seconds for page loads
        this.longWait = 30000;    // 30 seconds for network requests
    }

    /**
     * Block ads and set up page before test
     * Call this in beforeEach or at start of test
     */
    async blockAds() {
        await this.page.route('**/*', (route) => {
            const url = route.request().url();
            // Block known ad domains
            if (
                url.includes('doubleclick') ||
                url.includes('googleadservices') ||
                url.includes('facebook.com/tr') ||
                url.includes('analytics') ||
                url.includes('ads') ||
                url.includes('.jpg') ||
                url.includes('.png')
            ) {
                return route.abort('blockedbyclient');
            }
            route.continue();
        });
    }

    /**
     * Navigate to a specific URL
     */
    async navigateTo(path = '') {
        const fullUrl = path.startsWith('http') ? path : `${this.baseUrl}${path}`;
        await this.page.goto(fullUrl, { waitUntil: 'domcontentloaded' });
    }

    /**
     * Navigate to home page (landing)
     */
    async navigateHome() {
        await this.navigateTo('/');
    }

    /**
     * Wait for element visibility with timeout
     */
    async waitForElement(locator) {
        await locator.waitFor({ state: 'visible', timeout: this.mediumWait });
    }

    /**
     * Wait for loading state (network idle)
     */
    async waitForLoadState(state = 'networkidle') {
        await this.page.waitForLoadState(state, { timeout: this.longWait });
    }

    /**
     * Get text content from element
     */
    async getText(locator) {
        await this.waitForElement(locator);
        return await locator.textContent();
    }

    /**
     * Check if element is visible
     */
    async isElementVisible(locator) {
        try {
            await this.waitForElement(locator);
            return true;
        } catch {
            return false;
        }
    }

    /**
     * Take screenshot for debugging
     */
    async takeScreenshot(name) {
        const timestamp = new Date().getTime();
        await this.page.screenshot({ path: `screenshots/${name}-${timestamp}.png`, fullPage: true });
    }

    /**
     * Common assertion - element is visible
     */
    async assertVisible(locator, description = 'Element') {
        await this.waitForElement(locator);
        await expect(locator).toBeVisible();
    }

    /**
     * Common assertion - element has text
     */
    async assertHasText(locator, text, description = 'Element') {
        await this.waitForElement(locator);
        await expect(locator).toHaveText(text);
    }

    /**
     * Common assertion - element has value
     */
    async assertHasValue(locator, value, description = 'Element') {
        await this.waitForElement(locator);
        await expect(locator).toHaveValue(value);
    }

    /**
     * Get count of elements
     */
    async getElementCount(locator) {
        return await locator.count();
    }

    /**
     * Click and wait for navigation if applicable
     */
    async clickAndWait(locator, waitForNavigation = false) {
        if (waitForNavigation) {
            await Promise.all([
                this.page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
                locator.click()
            ]);
        } else {
            await locator.click();
        }
    }
}

module.exports = BasePage;
