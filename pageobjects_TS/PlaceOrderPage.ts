import {expect, Locator, Page } from "@playwright/test";

export class PlaceOrderPage {
    
    page : Page;
    couponApplyButton : Locator;
    couponInput: Locator;
    checkoutButton: Locator;
    streetAdd: Locator;
    city: Locator;
    state: Locator;
    zip: Locator;
    deliveryButton: Locator;
    stdDeliverMethod: Locator;
    paymentButton: Locator;
    cardPaymentMethod: Locator;
    cardNumber: Locator;
    cardExp: Locator;
    cardCvv: Locator;
    revOrderButton: Locator;
    delTime: Locator;
    placeOrderButton: Locator;
    termsCheckbox: Locator;
    orderConfirmTxt: Locator;
    orderNum: Locator;

    constructor(page: Page) {

        this.page = page;
        this.couponApplyButton = page.locator("[id='apply-coupon']");
        this.couponInput = page.locator("[id='coupon-input']");
        this.checkoutButton = page.locator("[id='checkout-button']");
        this.streetAdd = page.locator("input[name='line1']");
        this.city = page.locator("[name='city']");
        this.state = page.locator("[name='state']");
        this.zip = page.locator("[name='zip']");
        this.deliveryButton = page.locator("[id='continue-to-delivery']");
        this.stdDeliverMethod = page.locator("[for='ship-standard']");
        this.paymentButton = page.locator("[id='continue-to-payment']");
        this.cardPaymentMethod = page.locator("[for='pay-card']");
        this.cardNumber = page.locator("[name='cardNumber']");
        this.cardExp = page.locator("[name='expiry']");
        this.cardCvv = page.locator("[name='cvv']");
        this.revOrderButton = page.locator("[id='continue-to-review']");
        this.delTime = page.locator("[id='review-delivery']");
        this.placeOrderButton = page.locator("[id='place-order']");
        this.termsCheckbox = page.locator("[id='accept-terms']");
        this.orderConfirmTxt = page.getByText("Thank you, your order is placed");
        this.orderNum = page.locator("[id='order-number']");

    }

    async applyCoupon() {
        await this.couponApplyButton.click();
        await expect(this.page.locator("[id='coupon-error']")).toHaveText("Enter a coupon code.");

        await this.couponInput.fill("SAVE11");
        await this.couponApplyButton.click();
        await expect(this.page.locator("[id='coupon-error']")).toHaveText("Coupon SAVE11 does not exist.");

        await this.couponInput.fill("SAVE10");
        await this.couponApplyButton.click();
        await expect(this.page.locator("[id='coupon-applied']")).toContainText("SAVE10 applied: 10% off your order");
        await this.page.screenshot({ path: "coupon-applied.png" }); // whole page SS

        await this.checkoutButton.click();
    }

    async fillAddDetails() {
        await this.streetAdd.waitFor();
        await this.streetAdd.fill("1090 William Floyd Pkwy");
        await this.city.fill("Shirley");
        await this.state.fill("NY");
        await this.zip.fill("11967");
        await this.deliveryButton.click();
    }

    async deliveryConfirm() {
        await this.stdDeliverMethod.waitFor();
        await expect(this.stdDeliverMethod).toBeChecked();
        await this.paymentButton.click();
    }

    async cardPayment() {
        await this.cardPaymentMethod.waitFor();
        await expect(this.cardPaymentMethod).toBeChecked();
        await this.cardNumber.fill("4111111111111111");
        await this.cardExp.fill("12/35");
        await this.cardCvv.fill("123");
        await this.revOrderButton.click();
    }

    async reviewOrder() {
        await this.delTime.waitFor();
        console.log("Delivery Time: " + await this.delTime.textContent());
        await expect(this.placeOrderButton).toBeDisabled();
        await this.termsCheckbox.click();
        await this.placeOrderButton.click();
    }

    async verifyOrder() {
        await this.orderConfirmTxt.waitFor();
        await expect(this.orderConfirmTxt).toBeVisible();
        let orderNumber = await this.orderNum.textContent();
        console.log("Order Number is: " + orderNumber);
        await this.orderConfirmTxt.screenshot({ path: "order-confirmation.png" }); //element level SS
    }

}
module.exports = { PlaceOrderPage };