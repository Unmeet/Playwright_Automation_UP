const { test, expect, request } = require('@playwright/test');
const { APiUtils } = require('../utils/APiUtils');
const loginPayLoad = { userEmail: "returning_user", userPassword: "Practice@123" };
const orderPayLoad = { shippingAddress: { fullName: "Rae Returning", email: "returning@shoplab.test", phone: "+91 98765 43210", line1: "221 Lake View Road", line2: "Flat 4B", city: "Bengaluru", state: "KA", zip: "560001", country: "IN" }, payment: { method: "cod" }, saveAddress: false, addressType: "home", deliveryInstructions: "", orderNotes: "", leaveAtDoor: false, addressId: 1 };


let response;
test("Login", async () => {
    const apiContext = await request.newContext();
    const apiUtils = new APiUtils(apiContext, loginPayLoad);
    response = await apiUtils.createOrder(orderPayLoad);

});

test('API Place the order', async ({ page }) => {
    await page.addInitScript(value => {

        window.localStorage.setItem('token', value);
    }, response.token);
    await page.goto("https://unmeet.github.io/shoplab/");
    await page.locator(".user-menu .menu-trigger").mouseOver();
    await page.locator("a[id = 'menu-orders']").click();
    await page.locator("tbody").waitFor();
    const rows = await page.locator("tbody tr");


    for (let i = 0; i < await rows.count(); ++i) {
        const rowOrderId = await rows.nth(i).locator("th").textContent();
        if (response.orderId.includes(rowOrderId)) {
            await rows.nth(i).locator("button").first().click();
            break;
        }
    }
    const orderIdDetails = await page.locator(".col-text").textContent();
    //await page.pause();
    expect(response.orderId.includes(orderIdDetails)).toBeTruthy();

});