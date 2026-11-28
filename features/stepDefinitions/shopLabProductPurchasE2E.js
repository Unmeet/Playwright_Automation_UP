const { Given, When, Then } = require('@cucumber/cucumber');
const { PageObjectManager } = require('../../pageobjects/PageObjectManager');
const { expect } = require('@playwright/test');
const playwright = require('playwright');

Given('User is logged in to ShopLab application with {string} and {string}', { timeout: 100 * 1000 }, async function (username, password) {


    this.loginPage = this.poManager.getLoginPage();
    await this.loginPage.goTo();
    await this.loginPage.login(username, password);

});

When('User is adding {string} to cart', { timeout: 50 * 1000 }, async function (requiredProducts) {

    this.productPage = this.poManager.getProductPage();
    await this.productPage.searchAndAddToCart(requiredProducts);

});

Then('Verifying the {string} is present in the cart', async function (requiredProducts) {
    //Go to cart and verify the product added to cart
    let cartItemName = await this.productPage.goToCart();
    expect(cartItemName).toContain(requiredProducts);
});

Then('User enters the valid details for delivery and place the order', async function () {
    // PlaceOrder and Verify it
    this.placeOrderPage = this.poManager.getPlaceOrderPage();
    await this.placeOrderPage.applyCoupon();
    await this.placeOrderPage.fillAddDetails();
    await this.placeOrderPage.deliveryConfirm();
    await this.placeOrderPage.cardPayment();
    await this.placeOrderPage.reviewOrder();
});

Then('Verifies the order details', async function () {

    await this.placeOrderPage.verifyOrder();

});

Then('User Should get Validation {string} for {string}', async function (validationMsg, username) {

    const lockError = this.page.locator("[id='login-error']");
    await lockError.scrollIntoViewIfNeeded();
    await expect(lockError).toHaveText(validationMsg);
    console.log(`${username} is locked. Use another test account.`);

});

