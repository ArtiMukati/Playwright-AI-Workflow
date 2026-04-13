import { Page, Locator, expect } from '@playwright/test';

// Home Page Object Model
class HomePage {
    constructor(page) {
        this.page = page;
        this.searchInput = page.locator('input[id="search_product"]');
        this.searchButton = page.locator('button[id="submit_search"]');
        this.searchResults = page.locator('.features_items .col-sm-4');
        this.productNames = page.locator('.productinfo p');
    }

    async navigate() {
        await this.page.goto('https://automationexercise.com/', { waitUntil: 'domcontentloaded' });
    }

    async searchProduct(productName) {
        await this.searchInput.fill(productName);
        await this.searchButton.click();
        await this.page.waitForLoadState('networkidle');
    }

    async verifySearchResults(expectedProduct) {
        await expect(this.searchResults.first()).toBeVisible();
        const productTexts = await this.productNames.allTextContents();
        expect(productTexts.some(text => text.toLowerCase().includes(expectedProduct.toLowerCase()))).toBeTruthy();
    }

    async openFirstProduct() {
        await this.searchResults.first().locator('a').click();
    }
}

module.exports = HomePage;