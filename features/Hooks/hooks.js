const { PageObjectManager } = require('../../pageobjects/PageObjectManager');
const playwright = require('playwright');
const { Before, BeforeAll, After, AfterAll, BeforeStep, AfterStep, Status } = require('@cucumber/cucumber');


Before(async function () {
    const browser = await playwright.chromium.launch({ headless: false });
    const context = await browser.newContext();
    this.page = await context.newPage();
    this.poManager = new PageObjectManager(this.page);
});

BeforeStep(function () {
    // This hook will be executed before all steps in a scenario
})

AfterStep(async function ({ result }) {
    // This hook will be executed after all steps, and take a screenshot on step failure
    if (result.status === Status.FAILED) {
        await this.page.screenshot({ path: 'FailedStepSS.png' });
    }
})

After({tags: '@reg'}, async function () {
    await this.loginPage.logout();
})