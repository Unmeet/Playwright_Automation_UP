import { expect, Locator, Page } from "@playwright/test";

export class LoginPage {
      
    page : Page;
    usernameInput : Locator;
    passwordInput : Locator;
    loginButton : Locator;
    loginButtonIcon : Locator;
    myAcc : Locator;
    logOutButton : Locator;
    lockError : Locator;


    constructor(page: Page) {
        this.page = page;
        this.usernameInput = page.locator("[id = 'username']");
        this.passwordInput = page.locator("[id = 'password']");
        this.loginButton = page.locator("[id='login-button']");
        this.loginButtonIcon = page.locator("[id='nav-login']");
        this.myAcc = page.locator(".user-menu .menu-trigger");
        this.logOutButton = page.locator("[id='logout-button']");
        this.lockError = page.locator("[id='login-error']");
    }

    async goTo() {
        await this.page.goto("https://unmeet.github.io/shoplab/");
    }

    async login(username : string, password : string) {

        await this.loginButtonIcon.waitFor();
        await this.loginButtonIcon.click();
        await this.usernameInput.waitFor();
        await this.usernameInput.fill(username);
        await this.passwordInput.fill(password);
        await this.loginButton.click();
    
    }

    async logout(){
        await this.myAcc.click();
        await this.logOutButton.click();
        await expect(this.myAcc).toContainText("Log in");
    }
}
module.exports = { LoginPage };