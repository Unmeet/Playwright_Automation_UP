const { PageObjectManager } = require('../../pageobjects/PageObjectManager');
const { chromium } = require('@playwright/test');
const { BeforeAll, Before, After, AfterAll, AfterStep, Status } = require('@cucumber/cucumber');

// Module scope so every hook (including AfterAll, which has no World/`this`) can reach it
let browser;

// One browser for the whole run; headless on CI (no display), headed locally
BeforeAll(async function () {
    browser = await chromium.launch({ headless: !!process.env.CI }); //headless: false to watch
});

// Fresh, isolated context + page per scenario
Before(async function () {
    this.context = await browser.newContext();
    this.page = await this.context.newPage();
    this.poManager = new PageObjectManager(this.page);
});

// On step failure, attach a screenshot to the Cucumber report
AfterStep(async function ({ result }) {
    if (result.status === Status.FAILED) {
        const screenshot = await this.page.screenshot();
        this.attach(screenshot, 'image/png');
    }
});

// Cucumber runs After hooks in REVERSE order of definition,
// so this one (defined first) runs LAST, after logout below.
After(async function () {
    await this.context?.close();
});

After({ tags: '@reg' }, async function () {
    // Skip if the login step failed before loginPage was set
    if (this.loginPage) {
        await this.loginPage.logout();
    }
});

AfterAll(async function () {
    await browser?.close();
});
