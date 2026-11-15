import { Locator, Page } from "@playwright/test";

export class ProductPage {

    page : Page;
    heroPage : Locator;
    proDucts : Locator;
    searchBox : Locator;
    searchButton : Locator;
    contShopButton : Locator;
    cartButton : Locator;
    cartItem : Locator;

    constructor(page: Page) {

        this.page = page;
        this.heroPage = page.locator("[class='hero']");
        this.proDucts = page.locator("[class = 'pc-body']");
        this.searchBox = page.locator("[id = 'search-input']");
        this.searchButton = page.locator("[id = 'search-button']");
        this.contShopButton = page.locator("[id= 'mini-cart-continue']");
        this.cartButton = page.locator("[id = 'nav-cart']");
        this.cartItem = page.locator("[data-testid='cart-item-name']");
    }

    async searchAndAddToCart(requiredProducts : string) {

        let productName : String | null;
        let productPrice : String | null;

        await this.heroPage.waitFor();
        await this.searchBox.pressSequentially(requiredProducts);
        await this.searchButton.click();
        await this.proDucts.first().waitFor();
        await this.proDucts.first().scrollIntoViewIfNeeded();
        let productCount = await this.proDucts.count();

        for (let i = 0; i < productCount; i++) {

            productName = await this.proDucts.nth(i).locator("a").textContent();

            if (productName?.includes(requiredProducts)) {
                
                await this.proDucts.nth(i).locator("[data-testid = 'add-to-cart']").click();
                productPrice = await this.proDucts.nth(i).locator(".price-tag").textContent();
                console.log("Product " + productName + " added to cart with price: " + productPrice);
                break;
            }
        }
        ;
        await this.contShopButton.click();
    }


    async goToCart() {

        await this.cartButton.click();
        let cartItemName = await this.cartItem.textContent();
        //expect(cartItemName).toEqual(productName);
        return cartItemName;
    }
}
module.exports = { ProductPage };