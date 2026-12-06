// Hybrid test: create an order through the API, then check it in the UI.
// Runs against the local ShopLab server kit, which Playwright starts with `webServer`.
const { test, expect, request } = require('@playwright/test');
const { APiUtils } = require('../utils/APiUtils');

const BASE_URL = process.env.SHOPLAB_URL || 'http://localhost:3000';
const loginPayLoad = { username: 'standard_user', password: 'Practice@123' };
const orderPayLoad = {
    shippingAddress: { fullName: 'Sam Standard', phone: '+1 555 010 1001', line1: '12 Test Street', city: 'Austin', state: 'TX', zip: '73301', country: 'US' },
    payment: { cardName: 'Sam Standard', cardNumber: '4111 1111 1111 1111', expiry: '12/30', cvv: '123' },
};

let response;
test.beforeAll(async () => {
    const apiContext = await request.newContext({ baseURL: BASE_URL });
    const apiUtils = new APiUtils(apiContext, loginPayLoad);
    response = await apiUtils.createOrder(orderPayLoad);
    await apiContext.dispose();
});

test('API Place the order, verify it in My orders', async ({ page }) => {
    // Log the browser in by putting the API token where the store keeps it.
    await page.addInitScript(token => window.localStorage.setItem('shoplab_token', token), response.token);

    await page.goto(`${BASE_URL}/#orders`);
    const row = page.locator(`#order-row-${response.orderId}`);
    await expect(row).toBeVisible();
    await expect(row.getByTestId('order-status')).toHaveText('placed');

    await row.getByTestId('order-link').click();
    await expect(page.locator('#order-heading')).toHaveText(`Order #${response.orderId}`);
    await expect(page.getByTestId('order-detail-status')).toHaveText('placed');
});
