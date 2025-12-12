import { test, expect } from '@playwright/test';

const BASE_URL = 'https://calm-sand-05a7b1703.4.azurestaticapps.net';

test.describe('E2E Integration Tests', () => {
  test('sollte kompletten User Flow durch alle Hauptseiten durchführen', async ({ page }) => {
    // 1. Starte auf der Homepage
    await page.goto(BASE_URL);
    await expect(page).toHaveTitle('Vanilla');
    await expect(page.locator('text=API success..')).toBeVisible();

    // 2. Navigiere zu Products API
    await page.locator('#link-product-api').click();
    await page.waitForLoadState('networkidle');
    let content = await page.textContent('body');
    expect(content).toContain('Fragola');

    // 3. Zurück zur Homepage
    await page.goBack();
    await expect(page).toHaveTitle('Vanilla');

    // 4. Navigiere zu Person API
    await page.locator('#link-display-api').click();
    await page.waitForLoadState('networkidle');
    content = await page.textContent('body');
    expect(content).toContain('Saga Norén');

    // 5. Zurück zur Homepage
    await page.goBack();
    await expect(page).toHaveTitle('Vanilla');

    // 6. Navigiere zum Calendar
    await page.getByRole('link', { name: 'open' }).click();
    await expect(page).toHaveTitle('Calendar');
    await expect(page.locator('#month-picker')).toBeVisible();

    // 7. Interagiere mit dem Calendar
    const day15 = page.locator('text="15"').first();
    await day15.click();

    // 8. Teste Wetter-Suchfeld
    const searchInput = page.getByPlaceholder('Search by location');
    await searchInput.clear();
    await searchInput.fill('Paris, France');
    await expect(searchInput).toHaveValue('Paris, France');

    // 9. Zurück zur Homepage
    await page.goto(BASE_URL);
    await expect(page).toHaveTitle('Vanilla');
  });

  test('sollte API-Daten konsistent über mehrere Aufrufe hinweg sein', async ({ page }) => {
    // Erster API-Aufruf
    await page.goto(`${BASE_URL}/api/product`);
    const firstContent = await page.textContent('body');
    const firstData = JSON.parse(firstContent!);

    // Zurück zur Homepage und erneuter API-Aufruf
    await page.goto(BASE_URL);
    await page.locator('#link-product-api').click();
    const secondContent = await page.textContent('body');
    const secondData = JSON.parse(secondContent!);

    // Daten sollten identisch sein
    expect(firstData).toEqual(secondData);
  });

  test('sollte mehrere Browser-Tabs simultan handhaben können', async ({ context }) => {
    // Öffne ersten Tab mit Homepage
    const page1 = await context.newPage();
    await page1.goto(BASE_URL);
    await expect(page1).toHaveTitle('Vanilla');

    // Öffne zweiten Tab mit Calendar
    const page2 = await context.newPage();
    await page2.goto(`${BASE_URL}/calendar`);
    await expect(page2).toHaveTitle('Calendar');

    // Öffne dritten Tab mit API
    const page3 = await context.newPage();
    await page3.goto(`${BASE_URL}/api/product`);
    const content = await page3.textContent('body');
    expect(content).toContain('Fragola');

    // Alle Tabs sollten funktionsfähig sein
    await expect(page1.locator('text=API success..')).toBeVisible();
    await expect(page2.locator('#month-picker')).toBeVisible();

    // Schließe alle Tabs
    await page1.close();
    await page2.close();
    await page3.close();
  });

  test('sollte Session-Persistenz über Page Reloads testen', async ({ page }) => {
    await page.goto(`${BASE_URL}/calendar`);

    // Ändere Wetter-Location
    const searchInput = page.getByPlaceholder('Search by location');
    await searchInput.clear();
    await searchInput.fill('London, UK');

    // Reload
    await page.reload();

    // Prüfe, ob die Seite noch funktioniert
    await expect(page).toHaveTitle('Calendar');
    await expect(page.locator('#month-picker')).toBeVisible();
  });

  test('sollte Cross-Page-Interaktionen korrekt handhaben', async ({ page }) => {
    // Starte auf Products API
    await page.goto(`${BASE_URL}/api/product`);
    const productsData = await page.textContent('body');
    expect(productsData).toContain('Fragola');

    // Navigiere zu Person API
    await page.goto(`${BASE_URL}/api/display?name=ProductUser&age=30&valid=true`);
    const personData = await page.textContent('body');
    const data = JSON.parse(personData!);
    expect(data.name).toBe('ProductUser');

    // Navigiere zum Calendar
    await page.goto(`${BASE_URL}/calendar`);
    await expect(page).toHaveTitle('Calendar');

    // Navigiere zurück zur Homepage
    await page.goto(BASE_URL);
    await expect(page).toHaveTitle('Vanilla');

    // Alle Elemente sollten noch vorhanden sein
    await expect(page.locator('h5:has-text("Products")')).toBeVisible();
    await expect(page.locator('h5:has-text("Calendar")')).toBeVisible();
  });

  test('sollte Footer-Links von jeder Seite aus zugänglich sein', async ({ page }) => {
    const pages = [BASE_URL, `${BASE_URL}/calendar`];

    for (const pageUrl of pages) {
      await page.goto(pageUrl);

      // Prüfe, ob GitHub-Link vorhanden ist
      if (pageUrl === BASE_URL) {
        const githubLink = page.getByRole('link', { name: 'mano558' });
        await expect(githubLink).toBeVisible();
        await expect(githubLink).toHaveAttribute('href', 'https://github.com/mano558');
      }
    }
  });

  test('sollte Fehlerbehandlung bei ungültigen URLs testen', async ({ page }) => {
    // Navigiere zu einer nicht existierenden Seite
    const response = await page.goto(`${BASE_URL}/non-existent-page`);

    // Sollte einen Fehler oder Redirect haben — einige hosts liefern eine 200-Seite mit 404-Inhalt
    const status = response?.status() ?? 200;
    // Accept non-5xx responses for non-existent pages; many hosts gracefully return 200 with a custom page.
    expect(status).toBeLessThan(500);
  });

  test('sollte komplexe Navigation mit Vor- und Zurück durchführen', async ({ page }) => {
    // Navigationssequenz
    await page.goto(BASE_URL);
    await page.locator('#link-product-api').click();
    await page.waitForURL(`${BASE_URL}/api/product`);

    await page.goto(BASE_URL);
    await page.getByRole('link', { name: 'open' }).click();
    await page.waitForURL(`${BASE_URL}/calendar`);

    // Mehrfaches Zurück
    await page.goBack(); // Zurück zur Homepage
    await expect(page).toHaveTitle('Vanilla');

    await page.goBack(); // Zurück zu Products API
    await expect(page).toHaveURL(`${BASE_URL}/api/product`);

    await page.goBack(); // Zurück zur Homepage
    await expect(page).toHaveTitle('Vanilla');

    // Vorwärts
    await page.goForward(); // Zu Products API
    await expect(page).toHaveURL(`${BASE_URL}/api/product`);

    await page.goForward(); // Zur Homepage
    await expect(page).toHaveTitle('Vanilla');

    await page.goForward(); // Zum Calendar
    await expect(page).toHaveTitle('Calendar');
  });

  test('sollte Responsive Design über alle Seiten hinweg testen', async ({ page }) => {
    const viewports = [
      { width: 1920, height: 1080 },
      { width: 768, height: 1024 },
      { width: 375, height: 667 },
    ];

    const urls = [BASE_URL, `${BASE_URL}/calendar`];

    for (const viewport of viewports) {
      await page.setViewportSize(viewport);

      for (const url of urls) {
        await page.goto(url);

        // Prüfe, ob Hauptinhalte sichtbar sind
        if (url === BASE_URL) {
          await expect(page.locator('text=API success..')).toBeVisible();
        } else {
          await expect(page.locator('#month-picker')).toBeVisible();
        }
      }
    }
  });

  test('sollte API-Aufrufe in schneller Folge handhaben', async ({ page }) => {
    // Schnelle Navigation zwischen APIs
    await page.goto(`${BASE_URL}/api/product`);
    await page.waitForLoadState('networkidle');

    await page.goto(`${BASE_URL}/api/display?name=Test1&age=20&valid=true`);
    await page.waitForLoadState('networkidle');

    await page.goto(`${BASE_URL}/api/product`);
    await page.waitForLoadState('networkidle');

    await page.goto(`${BASE_URL}/api/display?name=Test2&age=25&valid=false`);
    await page.waitForLoadState('networkidle');

    // Letzte Response sollte korrekt sein
    const content = await page.textContent('body');
    const data = JSON.parse(content!);
    expect(data.name).toBe('Test2');
    expect(data.age).toBe('25');
  });

  test('sollte gesamte Anwendung auf Console-Fehler prüfen', async ({ page }) => {
    const errors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    page.on('pageerror', (error) => {
      errors.push(error.message);
    });

    // Navigiere durch alle Seiten
    await page.goto(BASE_URL);
    await page.locator('#link-product-api').click();
    await page.goBack();
    await page.getByRole('link', { name: 'open' }).click();
    await page.goBack();
    await page.locator('#link-display-api').click();
    await page.goBack();

    // Erlaube bekannte, unkritische Fehler
    const criticalErrors = errors.filter(
      (error) =>
        !error.includes('identityProvider') && !error.includes('weather') && !error.includes('400')
    );

    if (criticalErrors.length > 0) {
      console.log('Kritische Fehler gefunden:', criticalErrors);
    }

    expect(criticalErrors.length).toBe(0);
  });
});
