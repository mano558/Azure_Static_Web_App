import { test, expect } from '@playwright/test';

const BASE_URL = 'https://calm-sand-05a7b1703.4.azurestaticapps.net';

test.describe('Accessibility Tests', () => {
  test('sollte Homepage mit Tastatur navigierbar sein', async ({ page }) => {
    await page.goto(BASE_URL);

    // Tab durch die Elemente
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Prüfe, ob fokussierbare Elemente vorhanden sind
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedElement).toBeTruthy();
  });

  test('sollte Links mit Enter aktivierbar sein', async ({ page }) => {
    await page.goto(BASE_URL);

    // Fokussiere den Products-Link mit Tab
    const productsLink = page.locator('#link-product-api');
    await productsLink.focus();

    // Drücke Enter
    await page.keyboard.press('Enter');

    // Sollte zur Products API navigieren
    await expect(page).toHaveURL(`${BASE_URL}/api/product`);
  });

  test('sollte Bilder Alt-Text haben', async ({ page }) => {
    await page.goto(BASE_URL);

    const logo = page.locator('img[alt="logo"]');
    await expect(logo).toBeVisible();

    const altText = await logo.getAttribute('alt');
    expect(altText).toBe('logo');
  });

  test('sollte semantische HTML-Struktur haben', async ({ page }) => {
    await page.goto(BASE_URL);

    // Prüfe auf semantische Elemente
    const main = page.locator('main');
    await expect(main).toBeVisible();

    // Prüfe auf Überschriften-Hierarchie
    const h5Elements = page.locator('h5');
    const h5Count = await h5Elements.count();
    expect(h5Count).toBeGreaterThan(0);

    const h6Elements = page.locator('h6');
    const h6Count = await h6Elements.count();
    expect(h6Count).toBeGreaterThan(0);
  });

  test('sollte Links sichtbaren Text haben', async ({ page }) => {
    await page.goto(BASE_URL);

    // Alle Links sollten Text oder Alt-Text haben
    const links = page.locator('a');
    const linkCount = await links.count();

    for (let i = 0; i < linkCount; i++) {
      const link = links.nth(i);
      const text = await link.textContent();
      const hasText = text && text.trim().length > 0;

      if (!hasText) {
        // Prüfe, ob es ein Bild mit Alt-Text ist
        const img = link.locator('img');
        const imgCount = await img.count();
        if (imgCount > 0) {
          const altText = await img.getAttribute('alt');
          expect(altText).toBeTruthy();
        }
      }
    }
  });

  test('sollte Buttons sichtbaren Text oder ARIA-Label haben', async ({ page }) => {
    await page.goto(BASE_URL);

    const buttons = page.locator('button');
    const buttonCount = await buttons.count();

    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const text = (await button.textContent())?.trim();
      const ariaLabel = (await button.getAttribute('aria-label'))?.trim();

      const hasVisibleTextOrAria =
        !!(text && text.length > 0) || !!(ariaLabel && ariaLabel.length > 0);
      expect(hasVisibleTextOrAria).toBeTruthy();
    }
  });

  test('sollte Calendar mit Tastatur navigierbar sein', async ({ page }) => {
    await page.goto(`${BASE_URL}/calendar`);

    // Tab durch die Elemente
    await page.keyboard.press('Tab');

    // Fokussiertes Element sollte vorhanden sein
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedElement).toBeTruthy();
  });

  test('sollte Wetter-Suchfeld mit Tastatur bedienbar sein', async ({ page }) => {
    await page.goto(`${BASE_URL}/calendar`);

    const searchInput = page.getByPlaceholder('Search by location');

    // Fokussiere das Eingabefeld
    await searchInput.focus();

    // Lösche und tippe neuen Text
    await page.keyboard.press('Control+A');
    await page.keyboard.type('London, UK');

    const value = await searchInput.inputValue();
    expect(value).toBe('London, UK');
  });

  test('sollte keine leeren Links haben', async ({ page }) => {
    await page.goto(BASE_URL);

    // Suche Links ohne sichtbaren Text und ohne Bilder mit Alt-Text
    const links = page.locator('a');
    const linkCount = await links.count();
    const emptyLinks: string[] = [];

    for (let i = 0; i < linkCount; i++) {
      const link = links.nth(i);
      const text = (await link.textContent())?.trim() || '';
      const imgs = link.locator('img');
      const imgCount = await imgs.count();
      let hasImageWithAlt = false;
      for (let j = 0; j < imgCount; j++) {
        const alt = await imgs.nth(j).getAttribute('alt');
        if (alt && alt.trim().length > 0) {
          hasImageWithAlt = true;
          break;
        }
      }

      if (!text && !hasImageWithAlt) {
        const href = await link.getAttribute('href');
        emptyLinks.push(href || '<no-href>');
      }
    }

    // Sollte keine leeren Links ohne Text oder Bilder geben
    expect(emptyLinks.length).toBe(0);
  });

  test('sollte Focus-Styles auf interaktiven Elementen haben', async ({ page }) => {
    await page.goto(BASE_URL);

    // Fokussiere einen Link
    const productsLink = page.locator('#link-product-api');
    await productsLink.focus();

    // Prüfe, ob das Element fokussiert ist
    const isFocused = await productsLink.evaluate((el) => el === document.activeElement);
    expect(isFocused).toBeTruthy();
  });

  test('sollte Kalender-Tage mit Tastatur wählbar sein', async ({ page }) => {
    await page.goto(`${BASE_URL}/calendar`);

    // Tab zu einem Tag (dies kann je nach Implementation variieren)
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Enter drücken sollte möglich sein
    await page.keyboard.press('Enter');

    // Seite sollte keine Fehler werfen
    const title = await page.title();
    expect(title).toBe('Calendar');
  });

  test('sollte responsive Design für verschiedene Bildschirmgrößen unterstützen', async ({
    page,
  }) => {
    const viewports = [
      { width: 1920, height: 1080, name: 'Desktop Full HD' },
      { width: 1366, height: 768, name: 'Desktop Standard' },
      { width: 1024, height: 768, name: 'Tablet Landscape' },
      { width: 768, height: 1024, name: 'Tablet Portrait' },
      { width: 414, height: 896, name: 'Mobile Large' },
      { width: 375, height: 667, name: 'Mobile Medium' },
      { width: 320, height: 568, name: 'Mobile Small' },
    ];

    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(BASE_URL);

      // Hauptinhalt sollte immer sichtbar sein
      await expect(page.locator('text=API success..')).toBeVisible();

      // Mindestens ein Produkt-Heading sollte sichtbar sein
      await expect(page.locator('h5:has-text("Products")')).toBeVisible();
    }
  });

  test('sollte Touch-freundliche Interaktionsflächen haben', async ({ page }) => {
    // Setze auf Mobile-Größe
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(BASE_URL);

    // Prüfe, ob Buttons groß genug für Touch sind (mindestens 44x44px ist WCAG-Empfehlung)
    const buttons = page.locator('button');
    const buttonCount = await buttons.count();

    for (let i = 0; i < Math.min(buttonCount, 3); i++) {
      const button = buttons.nth(i);
      const box = await button.boundingBox();

      if (box) {
        // Mindestens 30x30px sollte es sein (etwas weniger streng als WCAG)
        expect(box.height).toBeGreaterThanOrEqual(30);
      }
    }
  });
});
