const { test, expect } = require('@playwright/test');
const { PageObjectManager } = require('../pageobjects/PageObjectManager');
const dataset = JSON.parse(JSON.stringify(require('../test-data/shoplabe2eTestData.json')));
const { customtest } = require('../test-data/shoplabe2eTestBase');


//test.describe.configure({mode: 'parallel'});
for (const data of dataset) {

    test(`Shoplab Purchase ${data.requiredProducts} End to End Cycle`, async ({ page }) => {

        //login method
        const poManager = new PageObjectManager(page);
        const loginPage = poManager.getLoginPage();
        await loginPage.goTo();
        await loginPage.login(data.username, data.password);

        // search and add to cart method
        const productPage = poManager.getProductPage();
        await productPage.searchAndAddToCart(data.requiredProducts);

        //Go to cart and verify the product added to cart
        let cartItemName = await productPage.goToCart();
        expect(cartItemName).toContain(data.requiredProducts);

        // PlaceOrder and Verify it
        const placeOrderPage = poManager.getPlaceOrderPage();
        await placeOrderPage.applyCoupon();
        await placeOrderPage.fillAddDetails();
        await placeOrderPage.deliveryConfirm();
        await placeOrderPage.cardPayment();
        await placeOrderPage.reviewOrder();
        await placeOrderPage.verifyOrder();

        //logout
        await loginPage.logout();
    });
}

customtest(`Shoplab Locked User scenario`, async ({ page, testDataforPurchaseOrder }) => {

    //login method
    const poManager = new PageObjectManager(page);
    const loginPage = poManager.getLoginPage();
    await loginPage.goTo();
    await loginPage.login(testDataforPurchaseOrder.username, testDataforPurchaseOrder.password);
    const lockError = page.locator("[id='login-error']");
    await lockError.scrollIntoViewIfNeeded();
    await expect(lockError).toHaveText("This account is locked. Use another test account.");
    console.log(`${testDataforPurchaseOrder.username} is locked. Use another test account.`);

});