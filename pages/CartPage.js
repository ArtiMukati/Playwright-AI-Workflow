import { Page, Locator, expect } from '@playwright/test';

// Cart Page Object Model
class CartPage {
    constructor(page) {
        this.page = page;
        this.cartItems = page.locator('tbody tr');
        this.productNames = page.locator('tbody tr td h4 a');
        this.quantities = page.locator('tbody tr td .cart_quantity button');
        this.prices = page.locator('tbody tr td .cart_price p');
        this.totals = page.locator('tbody tr td .cart_total p');
        this.proceedToCheckoutButton = page.locator('.btn.btn-default.check_out');
        this.totalAmount = page.locator('.col-sm-6 .total_area .total_amount');
    }

    async verifyCartItem(productName, quantity, price) {
        const itemCount = await this.cartItems.count();
        expect(itemCount).toBeGreaterThan(0);

        const names = await this.productNames.allTextContents();
        expect(names.some(name => name.includes(productName))).toBeTruthy();

        const qtyTexts = await this.quantities.allTextContents();
        expect(qtyTexts.some(qty => qty === quantity.toString())).toBeTruthy();

        const priceTexts = await this.prices.allTextContents();
        expect(priceTexts.some(p => p === price)).toBeTruthy();
    }

    async verifyTotalAmount(expectedTotal) {
        await expect(this.totalAmount).toHaveText(expectedTotal);
    }

    async proceedToCheckout() {
        await this.proceedToCheckoutButton.click();
    }
}

module.exports = CartPage;