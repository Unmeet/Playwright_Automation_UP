import { Locator, Page } from '@playwright/test';
import {LoginPage} from './LoginPage';
import {PlaceOrderPage} from './PlaceOrderPage';
import {ProductPage} from './ProductPage';


export class PageObjectManager{

    page : Page;
    loginPage : LoginPage;
    productPage : ProductPage;
    placeOrderPage : PlaceOrderPage;

    constructor(page:Page){

        this.page = page;
        this.loginPage = new LoginPage(page);
        this.productPage = new ProductPage(page);
        this.placeOrderPage = new PlaceOrderPage(page);

    }

    getLoginPage(){
       return this.loginPage;
    }

    getProductPage(){
        return this.productPage;
    }

    getPlaceOrderPage(){
        return this.placeOrderPage;
    }
}
module.exports = {PageObjectManager};
