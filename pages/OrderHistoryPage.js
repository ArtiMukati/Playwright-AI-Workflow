import { Page, Locator, expect } from '@playwright/test';

// Order History Page Object Model
class OrderHistoryPage {
    constructor(page) {
        this.page = page;
        this.orderHistoryLink = page.locator('a:has-text("Order History")');
        this.orderRows = page.locator('tbody tr');
        this.orderIds = page.locator('tbody tr td:nth-child(1)');
        this.orderDates = page.locator('tbody tr td:nth-child(2)');
        this.orderAmounts = page.locator('tbody tr td:nth-child(3)');
    }

    async navigateToOrderHistory() {
        await this.orderHistoryLink.click();
    }

    async verifyOrderInHistory(orderId, orderAmount) {
        const ids = await this.orderIds.allTextContents();
        expect(ids.some(id => id === orderId)).toBeTruthy();

        const amounts = await this.orderAmounts.allTextContents();
        expect(amounts.some(amount => amount === orderAmount)).toBeTruthy();
    }
}

module.exports = OrderHistoryPage;