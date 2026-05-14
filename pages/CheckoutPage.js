const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

// Checkout Page Object Model
class CheckoutPage extends BasePage {
    constructor(page) {
        super(page);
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

    /**
     * Verify checkout page is loaded with address details section
     */
    async verifyCheckoutPage() {
        await this.assertVisible(this.checkoutMessage, 'Checkout address details');
    }

    /**
     * Add delivery comment
     */
    async enterComment(comment) {
        await this.commentTextarea.fill(comment);
    }

    /**
     * Click place order to proceed to payment
     */
    async placeOrder() {
        await this.clickAndWait(this.placeOrderButton);
        await this.waitForLoadState('networkidle');
    }

    /**
     * Enter payment card details
     */
    async enterPaymentDetails(name, number, cvc, month, year) {
        await this.nameOnCard.fill(name);
        await this.cardNumber.fill(number);
        await this.cvc.fill(cvc);
        await this.expiryMonth.fill(month);
        await this.expiryYear.fill(year);
    }

    /**
     * Confirm payment and place order
     */
    async confirmPayment() {
        await this.clickAndWait(this.payButton);
        await this.waitForLoadState('networkidle');
    }

    /**
     * Verify order was successfully placed
     */
    async verifyOrderPlaced() {
        await this.assertHasText(this.orderPlacedMessage, 'Order Placed!', 'Order confirmation');
    }

    /**
     * Continue shopping after order
     */
    async continueShopping() {
        await this.clickAndWait(this.continueButton);
    }
}

module.exports = CheckoutPage;