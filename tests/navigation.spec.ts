import { test, expect } from '@playwright/test';

const BASE_URL = 'https://calm-sand-05a7b1703.4.azurestaticapps.net';

test.describe('Navigation Tests', () => {
  test('sollte zwischen Homepage und Products API navigieren können', async ({ page }) => {
    // Starte auf der Homepage
    await page.goto(BASE_URL);
    await expect(page).toHaveTitle('Vanilla');

    // Navigiere zur Products API
    await page.locator('#link-product-api').click();
    await expect(page).toHaveURL(`${BASE_URL}/api/product`);

    // Navigiere zurück zur Homepage
    await page.goBack();
    await expect(page).toHaveTitle('Vanilla');
  });

  test('sollte zwischen Homepage und Person API navigieren können', async ({ page }) => {
    await page.goto(BASE_URL);

    // Navigiere zur Person API
    await page.locator('#link-display-api').click();
    await expect(page).toHaveURL(/\/api\/display\?/);

    // Navigiere zurück
    await page.goBack();
    await expect(page).toHaveURL(BASE_URL + '/');
  });

  test('sollte zwischen Homepage und Calendar navigieren können', async ({ page }) => {
    await page.goto(BASE_URL);

    // Navigiere zum Calendar
    await page.getByRole('link', { name: 'open' }).click();
    await expect(page).toHaveURL(`${BASE_URL}/calendar`);
    await expect(page).toHaveTitle('Calendar');

    // Navigiere zurück
    await page.goBack();
    await expect(page).toHaveTitle('Vanilla');
  });

  test('sollte externe Links im Footer korrekt öffnen', async ({ page, context: _context }) => {
    await page.goto(BASE_URL);

    // GitHub Link
    const githubLink = page.getByRole('link', { name: 'mano558' });
    await expect(githubLink).toHaveAttribute('href', 'https://github.com/mano558');

    // Azure Link
    const azureLink = page.getByRole('link', { name: 'azure' });
    await expect(azureLink).toHaveAttribute(
      'href',
      'https://azure.microsoft.com/en-us/products/app-service/static/'
    );
  });

  test('sollte alle Login-Buttons die korrekten URLs haben', async ({ page }) => {
    await page.goto(BASE_URL);

    // GitHub Login
    const githubLogin = page.locator('button:has-text("(github) login") a');
    await expect(githubLogin).toHaveAttribute('href', '/login');

    // Microsoft Login
    const msLogin = page.locator('button:has-text("(microsoft) login") a');
    await expect(msLogin).toHaveAttribute('href', '/loginms');

    // Google Login
    const googleLogin = page.locator('button:has-text("(google) login") a');
    await expect(googleLogin).toHaveAttribute('href', '/logingoogle');

    // Apple Login
    const appleLogin = page.locator('button:has-text("(apple) login") a');
    await expect(appleLogin).toHaveAttribute('href', '/loginapple');

    // Keycloak Login
    const keycloakLogin = page.locator('button:has-text("(keycloak) login") a');
    await expect(keycloakLogin).toHaveAttribute('href', '/loginoid');
  });

  test('sollte Logout-Button die korrekte URL haben', async ({ page }) => {
    await page.goto(BASE_URL);

    const logoutLink = page.locator('a[href="/.auth/logout"]');
    await expect(logoutLink).toHaveAttribute('href', '/.auth/logout');
  });

  test('sollte Browser-Zurück-Navigation korrekt handhaben', async ({ page }) => {
    await page.goto(BASE_URL);

    // Navigiere durch mehrere Seiten
    await page.locator('#link-product-api').click();
    await page.waitForURL(`${BASE_URL}/api/product`);

    await page.goBack();
    await page.waitForURL(BASE_URL + '/');

    await page.getByRole('link', { name: 'open' }).click();
    await page.waitForURL(`${BASE_URL}/calendar`);

    await page.goBack();
    await page.waitForURL(BASE_URL + '/');

    // Verifiziere, dass wir wieder auf der Homepage sind
    await expect(page).toHaveTitle('Vanilla');
  });

  test('sollte Browser-Vorwärts-Navigation korrekt handhaben', async ({ page }) => {
    await page.goto(BASE_URL);

    // Navigiere zu einer anderen Seite
    await page.locator('#link-product-api').click();
    await page.waitForURL(`${BASE_URL}/api/product`);

    // Zurück
    await page.goBack();
    await page.waitForURL(BASE_URL + '/');

    // Vorwärts
    await page.goForward();
    await page.waitForURL(`${BASE_URL}/api/product`);
  });

  test('sollte direkte URL-Navigation für alle Hauptseiten unterstützen', async ({ page }) => {
    // Homepage
    await page.goto(BASE_URL);
    await expect(page).toHaveTitle('Vanilla');

    // Products API
    await page.goto(`${BASE_URL}/api/product`);
    const productsContent = await page.textContent('body');
    expect(productsContent).toContain('Fragola');

    // Person API
    await page.goto(`${BASE_URL}/api/display?name=Test&age=25&valid=true`);
    const personContent = await page.textContent('body');
    expect(personContent).toContain('Test');

    // Calendar
    await page.goto(`${BASE_URL}/calendar`);
    await expect(page).toHaveTitle('Calendar');
  });

  test('sollte Page Reload korrekt handhaben', async ({ page }) => {
    // Homepage reload
    await page.goto(BASE_URL);
    await page.reload();
    await expect(page).toHaveTitle('Vanilla');

    // Calendar reload
    await page.goto(`${BASE_URL}/calendar`);
    await page.reload();
    await expect(page).toHaveTitle('Calendar');

    // API reload
    await page.goto(`${BASE_URL}/api/product`);
    await page.reload();
    const content = await page.textContent('body');
    expect(content).toContain('Fragola');
  });

  test('sollte Navigation ohne JavaScript-Fehler durchführen', async ({ page }) => {
    const messages: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        messages.push(msg.text());
      }
    });

    await page.goto(BASE_URL);
    await page.locator('#link-product-api').click();
    await page.goBack();
    await page.getByRole('link', { name: 'open' }).click();
    await page.goBack();

    // Erlaube bekannte Fehler (z.B. "Cannot read properties of null")
    // aber keine kritischen Fehler
    const criticalErrors = messages.filter((msg) => !msg.includes('identityProvider'));

    expect(criticalErrors.length).toBe(0);
  });
});
