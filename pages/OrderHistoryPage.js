const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

// Order History Page Object Model
class OrderHistoryPage extends BasePage {
    constructor(page) {
        super(page);
        this.orderHistoryLink = page.locator('a:has-text("Order History")');
        this.orderRows = page.locator('tbody tr');
        this.orderIds = page.locator('tbody tr td:nth-child(1)');
        this.orderDates = page.locator('tbody tr td:nth-child(2)');
        this.orderAmounts = page.locator('tbody tr td:nth-child(3)');
    }

    /**
     * Navigate to order history page
     */
    async navigateToOrderHistory() {
        await this.clickAndWait(this.orderHistoryLink);
        await this.waitForLoadState('networkidle');
    }

    /**
     * Verify order exists in history with matching ID and amount
     */
    async verifyOrderInHistory(orderId, orderAmount) {
        const ids = await this.orderIds.allTextContents();
        const foundId = ids.some(id => id === orderId);
        expect(foundId).toBeTruthy();

        const amounts = await this.orderAmounts.allTextContents();
        const foundAmount = amounts.some(amount => amount === orderAmount);
        expect(foundAmount).toBeTruthy();
    }
}

module.exports = OrderHistoryPage;