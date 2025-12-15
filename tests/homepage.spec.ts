import { test, expect } from '@playwright/test';

const BASE_URL = 'https://calm-sand-05a7b1703.4.azurestaticapps.net';

test.describe('Homepage Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
  });

  test('sollte die Startseite erfolgreich laden', async ({ page }) => {
    await expect(page).toHaveTitle('Vanilla');
    await expect(page.locator('text=API success..')).toBeVisible();
  });

  test('sollte alle vier Haupt-Sektionen anzeigen', async ({ page }) => {
    // Products Sektion
    await expect(page.locator('h5:has-text("Products")')).toBeVisible();
    await expect(page.locator('h6:has-text("Product List")')).toBeVisible();
    await expect(
      page.locator('text=Sample API to GET/POST/PUT/DELETE list of fruits.')
    ).toBeVisible();

    // Person Sektion (erste)
    await expect(page.locator('h5:has-text("Person")').first()).toBeVisible();
    await expect(page.locator('h6:has-text("list of Person")')).toBeVisible();
    await expect(page.locator('text=Sample API to get a list of person.')).toBeVisible();

    // Calendar Sektion
    await expect(page.locator('h5:has-text("Calendar")')).toBeVisible();
    await expect(page.locator('h6:has-text("current Calendar")')).toBeVisible();
    await expect(page.locator('text=Sample Calendar API.')).toBeVisible();

    // Person Sektion (zweite)
    await expect(page.locator('h5:has-text("Person")').nth(1)).toBeVisible();
    await expect(page.locator('text=more...')).toBeVisible();
  });

  test('sollte alle API-Links anzeigen', async ({ page }) => {
    // Products GET Link
    const productsLink = page.locator('#link-product-api');
    await expect(productsLink).toBeVisible();
    await expect(productsLink).toHaveText('GET');
    await expect(productsLink).toHaveAttribute('href', '/api/product');

    // Person GET Link
    const personLink = page.locator('#link-display-api');
    await expect(personLink).toBeVisible();
    await expect(personLink).toHaveText('GET');

    // Calendar open Link
    const calendarLink = page.getByRole('link', { name: 'open' });
    await expect(calendarLink).toBeVisible();
    await expect(calendarLink).toHaveAttribute('href', '/calendar');
  });

  test('sollte alle Login-Buttons im Footer anzeigen', async ({ page }) => {
    // GitHub Login
    await expect(page.locator('button:has-text("(github) login")')).toBeVisible();

    // Microsoft Login
    await expect(page.locator('button:has-text("(microsoft) login")')).toBeVisible();

    // Google Login
    await expect(page.locator('button:has-text("(google) login")')).toBeVisible();

    // Apple Login
    await expect(page.locator('button:has-text("(apple) login")')).toBeVisible();

    // Keycloak Login
    await expect(page.locator('button:has-text("(keycloak) login")')).toBeVisible();
  });

  test('sollte Footer-Informationen korrekt anzeigen', async ({ page }) => {
    // GitHub Link
    const githubLink = page.getByRole('link', { name: 'mano558' });
    await expect(githubLink).toBeVisible();
    await expect(githubLink).toHaveAttribute('href', 'https://github.com/mano558');

    // Azure Link
    const azureLink = page.getByRole('link', { name: 'azure' });
    await expect(azureLink).toBeVisible();
    await expect(azureLink).toHaveAttribute(
      'href',
      'https://azure.microsoft.com/en-us/products/app-service/static/'
    );

    // Jahr
    await expect(page.locator('text=2023')).toBeVisible();

    // Logo
    await expect(page.locator('img[alt="logo"]')).toBeVisible();
  });

  test('sollte Logout-Button anzeigen', async ({ page }) => {
    const logoutButton = page.locator('button:has(a[href="/.auth/logout"])');
    await expect(logoutButton).toBeVisible();
  });

  test('sollte responsive sein', async ({ page }) => {
    // Test verschiedene Viewport-Größen
    const viewports = [
      { width: 1920, height: 1080, name: 'Desktop' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 375, height: 667, name: 'Mobile' },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await expect(page.locator('text=API success..')).toBeVisible();
      await expect(page.locator('h5:has-text("Products")')).toBeVisible();
    }
  });
});
