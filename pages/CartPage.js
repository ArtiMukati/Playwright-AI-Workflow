const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

// Cart Page Object Model
class CartPage extends BasePage {
    constructor(page) {
        super(page);
        this.cartItems = page.locator('tbody tr');
        this.productNames = page.locator('tbody tr td h4 a');
        this.quantities = page.locator('tbody tr td .cart_quantity button');
        this.prices = page.locator('tbody tr td .cart_price p');
        this.totals = page.locator('tbody tr td .cart_total p');
        this.proceedToCheckoutButton = page.locator('.btn.btn-default.check_out');
        this.totalAmount = page.locator('.col-sm-6 .total_area .total_amount');
        this.subtotalAmount = page.locator('.col-sm-6 .total_area .subtotal');
        this.taxAmount = page.locator('.col-sm-6 .total_area .tax');
        this.quantityInputs = page.locator('tbody tr td .cart_quantity input');
        this.removeButtons = page.locator('tbody tr td .cart_delete a');
    }

    /**
     * Verify item exists in cart with matching details
     */
    async verifyCartItem(productName, quantity, price) {
        const itemCount = await this.getElementCount(this.cartItems);
        expect(itemCount).toBeGreaterThan(0);

        const names = await this.productNames.allTextContents();
        const foundName = names.some(name => name.includes(productName));
        expect(foundName).toBeTruthy();

        const qtyTexts = await this.quantities.allTextContents();
        const foundQty = qtyTexts.some(qty => qty === quantity.toString());
        expect(foundQty).toBeTruthy();

        const priceTexts = await this.prices.allTextContents();
        const foundPrice = priceTexts.some(p => p === price);
        expect(foundPrice).toBeTruthy();
    }

      async verifyTotalAmount(expectedTotal) {
        await this.assertHasText(this.totalAmount, expectedTotal, 'Total amount');
    }

       async getSubtotal() {
        const subtotalText = await this.getText(this.subtotalAmount);
        return parseFloat(subtotalText.replace('Rs. ', ''));
    }

     async getTax() {
        const taxText = await this.getText(this.taxAmount);
        return parseFloat(taxText.replace('Rs. ', ''));
    }

     async getFinalTotal() {
        const totalText = await this.getText(this.totalAmount);
        return parseFloat(totalText.replace('Rs. ', ''));
    }

       async updateQuantity(index, newQuantity) {
        await this.quantityInputs.nth(index).fill(newQuantity.toString());
        await this.waitForLoadState('networkidle');
    }

    async removeItem(index) {
        await this.clickAndWait(this.removeButtons.nth(index));
        await this.waitForLoadState('networkidle');
    }

     async proceedToCheckout() {
        await this.clickAndWait(this.proceedToCheckoutButton, true);
    }
}

module.exports = CartPage;