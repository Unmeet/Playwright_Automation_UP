const {LoginPage} = require('./LoginPage');
const {PlaceOrderPage} = require('./PlaceOrderPage');
const {ProductPage} = require('./ProductPage');

class PageObjectManager{

    constructor(page){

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
