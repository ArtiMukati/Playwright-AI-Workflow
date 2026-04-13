import { Page, Locator, expect } from '@playwright/test';

// Checkout Page Object Model
class CheckoutPage {
    constructor(page) {
        this.page = page;
        this.checkoutMessage = page.locator('h2:has-text("Address Details")');
        this.commentTextarea = page.locator('.form-control');
        this.placeOrderButton = page.locator('.btn.btn-default.check_out');
        this.nameOnCard = page.locator('[data-qa="name-on-card"]');
        this.cardNumber = page.locator('[data-qa="card-number"]');
        this.cvc = page.locator('[data-qa="cvc"]');
        this.expiryMonth = page.locator('[data-qa="expiry-month"]');
        this.expiryYear = page.locator('[data-qa="expiry-year"]');
        this.payButton = page.locator('#submit');
        this.orderPlacedMessage = page.locator('[data-qa="order-placed"] h2');
        this.continueButton = page.locator('[data-qa="continue-button"]');
    }

    async verifyCheckoutPage() {
        await expect(this.checkoutMessage).toBeVisible();
    }

    async enterComment(comment) {
        await this.commentTextarea.fill(comment);
    }

    async placeOrder() {
        await this.placeOrderButton.click();
    }

    async enterPaymentDetails(name, number, cvc, month, year) {
        await this.nameOnCard.fill(name);
        await this.cardNumber.fill(number);
        await this.cvc.fill(cvc);
        await this.expiryMonth.fill(month);
        await this.expiryYear.fill(year);
    }

    async confirmPayment() {
        await this.payButton.click();
    }

    async verifyOrderPlaced() {
        await expect(this.orderPlacedMessage).toHaveText('Order Placed!');
    }

    async continueShopping() {
        await this.continueButton.click();
    }
}

module.exports = CheckoutPage;