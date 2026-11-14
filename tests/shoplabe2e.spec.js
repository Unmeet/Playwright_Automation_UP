const { test, expect } = require('@playwright/test');

test("Shoplabe2e", async ({ browser, page }) => {

    await page.goto("https://unmeet.github.io/shoplab/");

    //Cred
    const username = "standard_user";
    const password = "Practice@123";

    //Required variables
    const requiredProducts = "Jacket";
    let productName;
    let productPrice;

    // locators
    const loginButtonIcon = page.locator(".user-menu");
    const usernameInput = page.locator("[id = 'username']");
    const passwordInput = page.locator("[id = 'password']");
    const loginButton = page.locator("[id='login-button']");
    const myAcc = page.locator(".user-menu .menu-trigger");
    const proDucts = page.locator("[class = 'pc-body']");
    const searchBox = page.locator("[id = 'search-input']");
    const searchButton = page.locator("[id = 'search-button']");
    const contShopButton = page.locator("[id= 'mini-cart-continue']");
    const cartButton = page.locator("[id = 'nav-cart']");
    const cartItem = page.locator("[data-testid='cart-item-name']");
    const couponApplyButton = page.locator("[id='apply-coupon']");
    const couponInput = page.locator("[id='coupon-input']");
    const checkoutButton = page.locator("[id='checkout-button']");
    const streetAdd = page.locator("input[name='line1']");
    const city = page.locator("[name='city']");
    const state = page.locator("[name='state']");
    const zip = page.locator("[name='zip']");
    const deliveryButton = page.locator("[id='continue-to-delivery']");
    const stdDeliverMethod = page.locator("[for='ship-standard']");
    const paymentButton = page.locator("[id='continue-to-payment']");
    const cardPaymentMethod = page.locator("[for='pay-card']");
    const cardNumber = page.locator("[name='cardNumber']");
    const cardExp = page.locator("[name='expiry']");
    const cardCvv = page.locator("[name='cvv']");
    const revOrderButton = page.locator("[id='continue-to-review']");
    const delTime = page.locator("[id='review-delivery']");
    const placeOrderButton = page.locator("[id='place-order']");
    const termsCheckbox = page.locator("[id='accept-terms']");
    const orderConfirmTxt = page.getByText("Thank you, your order is placed");
    const orderNum = page.locator("[id='order-number']");


    //login method
    await loginButtonIcon.waitFor();
    await loginButtonIcon.click();

    await usernameInput.waitFor();

    await usernameInput.fill(username);
    await passwordInput.fill(password);
    await loginButton.click();

    await myAcc.waitFor();
    await expect(myAcc).toContainText("Hi,");



    // search and add to cart method
    await searchBox.pressSequentially(requiredProducts);
    await searchButton.click();



    //Add to Cart Method
    await proDucts.first().waitFor();
    let productCount = await proDucts.count();

    for (let i = 0; i < productCount; i++) {

        productName = await proDucts.nth(i).locator("a").textContent();

        if (productName.includes(requiredProducts)) {
            await proDucts.nth(i).locator("[data-testid = 'add-to-cart']").click();
            productPrice = await proDucts.nth(i).locator(".price-tag").textContent();
            console.log("Product " + productName + " added to cart with price: " + productPrice);
            break;
        }
    }
    await contShopButton.click();



    // Go to Cart and Verify Product
    await cartButton.click();
    let cartItemName = await cartItem.textContent();
    expect(cartItemName).toEqual(productName);



    // Apply Coupon and Verify Discount
    await couponApplyButton.click();
    await expect(page.locator("[id='coupon-error']")).toHaveText("Enter a coupon code.");

    await couponInput.fill("SAVE11");
    await couponApplyButton.click();
    await expect(page.locator("[id='coupon-error']")).toHaveText("Coupon SAVE11 does not exist.");

    await couponInput.fill("SAVE10");
    await couponApplyButton.click();
    await expect(page.locator("[id='coupon-applied']")).toContainText("SAVE10 applied: 10% off your order");
    await page.screenshot({ path: "coupon-applied.png" }); // whole page SS

    await checkoutButton.click();



    //Checkout and Verify Order Summary
    await streetAdd.waitFor();
    await streetAdd.fill("1090 William Floyd Pkwy");
    await city.fill("Shirley");
    await state.fill("NY");
    await zip.fill("11967");
    await deliveryButton.click();

    await stdDeliverMethod.waitFor();
    await expect(stdDeliverMethod).toBeChecked();
    await paymentButton.click();

    await cardPaymentMethod.waitFor();
    await expect(cardPaymentMethod).toBeChecked();
    await cardNumber.fill("4111111111111111");
    await cardExp.fill("12/35");
    await cardCvv.fill("123");
    await revOrderButton.click();

    await delTime.waitFor();
    console.log("Delivery Time: " + await delTime.textContent());
    await expect(placeOrderButton).toBeDisabled();
    await termsCheckbox.click();
    await placeOrderButton.click();

    await orderConfirmTxt.waitFor();
    await expect(orderConfirmTxt).toBeVisible();
    let orderNumber = await orderNum.textContent();
    console.log("Order Number is: " + orderNumber);
    await orderConfirmTxt.screenshot({ path: "order-confirmation.png" }); //element level SS


});