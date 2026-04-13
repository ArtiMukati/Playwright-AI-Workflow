import { Page, Locator, expect } from '@playwright/test';

// Product Page Object Model
class ProductPage {
    constructor(page) {
        this.page = page;
        this.productName = page.locator('.product-information h2');
        this.productPrice = page.locator('.product-information span span');
        this.quantityInput = page.locator('#quantity');
        this.addToCartButton = page.locator('.cart');
        this.viewCartLink = page.locator('u:has-text("View Cart")');
    }

    async verifyProductDetails(expectedName, expectedPrice) {
        await expect(this.productName).toHaveText(expectedName);
        await expect(this.productPrice).toHaveText(expectedPrice);
    }

    async setQuantity(quantity) {
        await this.quantityInput.clear();
        await this.quantityInput.fill(quantity.toString());
    }

    async addToCart() {
        await this.addToCartButton.click();
        await this.viewCartLink.waitFor({ state: 'visible' });
    }

    async viewCart() {
        await this.viewCartLink.click();
    }
}

module.exports = ProductPage;