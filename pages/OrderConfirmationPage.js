const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

// Order Confirmation/Payment Page Object Model
class OrderConfirmationPage extends BasePage {
    constructor(page) {
        super(page);
        // Locators for payment details
        this.nameOnCardInput = page.locator('input[data-qa="name-on-card"]');
        this.cardNumberInput = page.locator('input[data-qa="card-number"]');
        this.cvcInput = page.locator('input[data-qa="cvc"]');
        this.expiryMonthInput = page.locator('input[data-qa="expiry-month"]');
        this.expiryYearInput = page.locator('input[data-qa="expiry-year"]');
        this.payAndConfirmButton = page.locator('button[data-qa="pay-button"]');
        this.orderPlacedSuccessMessage = page.locator('h2.title.text-center'); // Typically "ORDER PLACED!"
        this.continueButton = page.locator('a[data-qa="continue-button"]'); // On confirmation page
    }

    /**
     * Fills in the payment details on the payment page.
     * Assumes user is already on the payment page.
     */
    async fillPaymentDetails(nameOnCard, cardNumber, cvc, expiryMonth, expiryYear) {
        await this.waitForElement(this.nameOnCardInput);
        await this.nameOnCardInput.fill(nameOnCard);
        await this.cardNumberInput.fill(cardNumber);
        await this.cvcInput.fill(cvc);
        await this.expiryMonthInput.fill(expiryMonth);
        await this.expiryYearInput.fill(expiryYear);
        await this.waitForLoadState('domcontentloaded'); // Ensure fields are stable
    }

    /**
     * Clicks the 'Pay and Confirm Order' button.
     */
    async payAndConfirmOrder() {
        await this.clickAndWait(this.payAndConfirmButton, true); // True, as this typically leads to a new page/state
        await this.waitForLoadState('networkidle');
    }

    /**
     * Verifies that the order has been placed successfully.
     */
    async verifyOrderPlacedSuccessfully() {
        await this.assertVisible(this.orderPlacedSuccessMessage, 'Order placed success message');
        await this.assertHasText(this.orderPlacedSuccessMessage, 'ORDER PLACED!', 'Order placed success text');
    }

    /**
     * Clicks the continue button after order placement.
     */
    async clickContinueOnConfirmation() {
        await this.clickAndWait(this.continueButton);
        await this.waitForLoadState('networkidle');
    }
}
module.exports = OrderConfirmationPage;