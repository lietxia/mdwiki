import { test, expect } from '@playwright/test';

const localUrl = 'http://localhost:9000/mdwiki-debug.html';

test.describe('MDwiki Basic Tests', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto(localUrl);
        await page.waitForSelector('#start-tests', { timeout: 30000 });
    });

    test('It has a title', async ({ page }) => {
        await expect(page).toHaveTitle('MDwiki - Markdown based wiki done 100% on the client via javascript');
    });

    test('It has a bootstrap navigation menu at the top', async ({ page }) => {
        const nav = page.locator('ul.nav');
        await expect(nav).toBeVisible();
    });

    test('It has the page brand set correctly', async ({ page }) => {
        const brand = page.locator('a.navbar-brand');
        await expect(brand).toHaveText('MDwiki');
    });
});
