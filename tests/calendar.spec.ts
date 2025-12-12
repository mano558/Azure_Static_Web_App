import { test, expect } from '@playwright/test';

const BASE_URL = 'https://calm-sand-05a7b1703.4.azurestaticapps.net';

test.describe('Calendar Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/calendar`);
  });

  test('sollte die Calendar-Seite erfolgreich laden', async ({ page }) => {
    await expect(page).toHaveTitle('Calendar');
  });

  test('sollte Kalender-Header mit Monat und Jahr anzeigen', async ({ page }) => {
    // Prüfe, ob der aktuelle Monat angezeigt wird
    const monthElement = page.locator('text=December').first();
    await expect(monthElement).toBeVisible();

    // Prüfe, ob das Jahr 2025 angezeigt wird
    const yearElement = page.locator('text=2025');
    await expect(yearElement).toBeVisible();
  });

  test('sollte Navigationspfeile für Monatswechsel anzeigen', async ({ page }) => {
    // Linker Pfeil (vorheriger Monat)
    const prevButton = page.locator('text=<');
    await expect(prevButton).toBeVisible();

    // Rechter Pfeil (nächster Monat)
    const nextButton = page.locator('text=>');
    await expect(nextButton).toBeVisible();
  });

  test('sollte alle Wochentage anzeigen', async ({ page }) => {
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for (const day of weekdays) {
      await expect(page.locator(`text=${day}`)).toBeVisible();
    }
  });

  test('sollte alle Tage des Monats anzeigen', async ({ page }) => {
    // Dezember hat 31 Tage
    for (let day = 1; day <= 31; day++) {
      const dayElement = page.locator(`text="${day}"`).first();
      await expect(dayElement).toBeVisible();
    }
  });

  test('sollte "TODAY" Sektion anzeigen', async ({ page }) => {
    await expect(page.locator('text=TODAY')).toBeVisible();
  });

  test('sollte aktuelles Datum und Uhrzeit anzeigen', async ({ page }) => {
    // Prüfe, ob Zeitanzeige vorhanden ist (Format: HH:MM:SS)
    const timeElement = page.locator('text=/\\d{2}:\\d{2}:\\d{2}/');
    await expect(timeElement).toBeVisible();

    // Prüfe, ob Datumsanzeige vorhanden ist
    const dateElement = page.locator('text=/Friday, December \\d{1,2}, 2025/');
    await expect(dateElement).toBeVisible();
  });

  test('sollte Wetter-Suchfeld anzeigen', async ({ page }) => {
    const searchInput = page.getByPlaceholder('Search by location');
    await expect(searchInput).toBeVisible();
    
    // Prüfe Standardwert
    await expect(searchInput).toHaveValue('Berlin, Germany');
  });

  test('sollte Wetter-Suchfeld-Label anzeigen', async ({ page }) => {
    await expect(page.locator('text=Get weather data for:')).toBeVisible();
  });

  test('sollte auf Tag-Klick reagieren', async ({ page }) => {
    const day15 = page.locator('text="15"').first();
    await day15.click();
    
    // Tag sollte immer noch sichtbar sein
    await expect(day15).toBeVisible();
  });

  test('sollte Monat vorwärts navigieren können', async ({ page }) => {
    const nextButton = page.locator('text=>');
    await nextButton.click();
    
    // Warte kurz auf Animation/Update
    await page.waitForTimeout(500);
    
    // Jahr sollte noch 2025 sein oder 2026 (wenn wir von Dezember weitergehen)
    const yearElement = page.locator('text=/202[56]/');
    await expect(yearElement).toBeVisible();
  });

  test('sollte Monat rückwärts navigieren können', async ({ page }) => {
    const prevButton = page.locator('text=<');
    await prevButton.click();
    
    // Warte kurz auf Animation/Update
    await page.waitForTimeout(500);
    
    // Monat sollte sich geändert haben (November oder Jahr 2024)
    await expect(page.locator('text=/November|2024/')).toBeVisible();
  });

  test('sollte Wetter-Suchfeld bearbeiten können', async ({ page }) => {
    const searchInput = page.getByPlaceholder('Search by location');
    
    await searchInput.clear();
    await searchInput.fill('Paris, France');
    
    await expect(searchInput).toHaveValue('Paris, France');
  });

  test('sollte von der Homepage zur Calendar-Seite navigieren können', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Klicke auf den "open" Link
    await page.getByRole('link', { name: 'open' }).click();
    
    // Prüfe, ob wir auf der Calendar-Seite sind
    await expect(page).toHaveURL(`${BASE_URL}/calendar`);
    await expect(page).toHaveTitle('Calendar');
  });

  test('sollte responsive Kalender-Layout haben', async ({ page }) => {
    // Test verschiedene Viewport-Größen
    const viewports = [
      { width: 1920, height: 1080, name: 'Desktop' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 375, height: 667, name: 'Mobile' }
    ];

    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      
      // Kalender sollte immer sichtbar sein
      await expect(page.locator('text=December')).toBeVisible();
      await expect(page.locator('text=TODAY')).toBeVisible();
    }
  });

  test('sollte Zeit kontinuierlich aktualisieren', async ({ page }) => {
    // Hole die erste Zeitanzeige
    const initialTime = await page.locator('text=/\\d{2}:\\d{2}:\\d{2}/').textContent();
    
    // Warte 2 Sekunden
    await page.waitForTimeout(2000);
    
    // Hole die aktualisierte Zeitanzeige
    const updatedTime = await page.locator('text=/\\d{2}:\\d{2}:\\d{2}/').textContent();
    
    // Die Zeit sollte sich geändert haben
    expect(initialTime).not.toBe(updatedTime);
  });

  test('sollte korrektes Datum-Format verwenden', async ({ page }) => {
    const dateText = await page.locator('text=/[A-Za-z]+, [A-Za-z]+ \\d{1,2}, \\d{4}/').textContent();
    
    expect(dateText).toBeTruthy();
    expect(dateText).toMatch(/^[A-Za-z]+, [A-Za-z]+ \d{1,2}, \d{4}$/);
  });
});