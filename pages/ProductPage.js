const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

// Product Page Object Model
class ProductPage extends BasePage {
    constructor(page) {
        super(page);
        this.productName = page.locator('.product-information h2');
        this.productPrice = page.locator('.product-information span span');
        this.quantityInput = page.locator('#quantity');
        this.addToCartButton = page.locator('[data-qa="cart"], .cart');
        this.viewCartLink = page.locator('u:has-text("View Cart")');
    }

    /**
     * Verify product details match expectations
     */
    async verifyProductDetails(expectedName, expectedPrice) {
        await this.assertHasText(this.productName, expectedName, 'Product name');
        await this.assertHasText(this.productPrice, expectedPrice, 'Product price');
    }

    /**
     * Set quantity for product
     */
    async setQuantity(quantity) {
        await this.quantityInput.clear();
        await this.quantityInput.fill(quantity.toString());
    }

    /**
     * Add product to cart and verify cart link appears
     */
    async addToCart() {
        await this.clickAndWait(this.addToCartButton);
        await this.waitForElement(this.viewCartLink);
    }

    /**
     * Navigate to cart page
     */
    async viewCart() {
        await this.clickAndWait(this.viewCartLink, true);
    }
}

module.exports = ProductPage;