import { test, expect } from '@playwright/test';

const BASE_URL = 'https://calm-sand-05a7b1703.4.azurestaticapps.net';

test.describe('Person API Tests', () => {
  test('sollte Person Display API mit Standard-Parametern aufrufen', async ({ page }) => {
    await page.goto(`${BASE_URL}/api/display?name=Visitor&age=20&valid=false`);
    await page.waitForLoadState('networkidle');

    const content = await page.textContent('body');
    expect(content).toBeTruthy();

    const data = JSON.parse(content!);
    
    // Validiere Struktur
    expect(data).toHaveProperty('quote');
    expect(data).toHaveProperty('occupation');
    expect(data).toHaveProperty('significant');
    expect(data).toHaveProperty('name');
    expect(data).toHaveProperty('age');
    expect(data).toHaveProperty('valid');
    expect(data).toHaveProperty('date');
  });

  test('sollte übergebene Parameter korrekt zurückgeben', async ({ page }) => {
    await page.goto(`${BASE_URL}/api/display?name=Visitor&age=20&valid=false`);
    await page.waitForLoadState('networkidle');

    const content = await page.textContent('body');
    const data = JSON.parse(content!);

    expect(data.name).toBe('Visitor');
    expect(data.age).toBe('20');
    expect(data.valid).toBe('false');
  });

  test('sollte "Saga Norén" Quote enthalten', async ({ page }) => {
    await page.goto(`${BASE_URL}/api/display?name=Visitor&age=20&valid=false`);
    await page.waitForLoadState('networkidle');

    const content = await page.textContent('body');
    const data = JSON.parse(content!);

    expect(data.quote).toContain('Saga Norén');
    expect(data.quote).toContain('Länskrim Malmö');
  });

  test('sollte "Police investigator" Beruf haben', async ({ page }) => {
    await page.goto(`${BASE_URL}/api/display?name=Visitor&age=20&valid=false`);
    await page.waitForLoadState('networkidle');

    const content = await page.textContent('body');
    const data = JSON.parse(content!);

    expect(data.occupation).toBe('Police investigator');
  });

  test('sollte significant Objekt mit korrekter Struktur haben', async ({ page }) => {
    await page.goto(`${BASE_URL}/api/display?name=Visitor&age=20&valid=false`);
    await page.waitForLoadState('networkidle');

    const content = await page.textContent('body');
    const data = JSON.parse(content!);

    expect(data.significant).toHaveProperty('lover');
    expect(data.significant).toHaveProperty('ex-boyfriend');
    expect(data.significant).toHaveProperty('friendship');

    expect(data.significant.lover).toBe('Henrik Sabroe');
    expect(data.significant['ex-boyfriend']).toBe('Jakob Sandberg');
    expect(data.significant.friendship).toBe('Martin Rohde');
  });

  test('sollte aktuelles Datum enthalten', async ({ page }) => {
    await page.goto(`${BASE_URL}/api/display?name=Visitor&age=20&valid=false`);
    await page.waitForLoadState('networkidle');

    const content = await page.textContent('body');
    const data = JSON.parse(content!);

    expect(data.date).toBeTruthy();
    expect(data.date).toContain('2025');
  });

  test('sollte mit verschiedenen Namen funktionieren', async ({ page }) => {
    const testCases = [
      { name: 'John', age: 30, valid: true },
      { name: 'Jane', age: 25, valid: false },
      { name: 'Test', age: 40, valid: true }
    ];

    for (const testCase of testCases) {
      await page.goto(`${BASE_URL}/api/display?name=${testCase.name}&age=${testCase.age}&valid=${testCase.valid}`);
      await page.waitForLoadState('networkidle');

      const content = await page.textContent('body');
      const data = JSON.parse(content!);

      expect(data.name).toBe(testCase.name);
      expect(data.age).toBe(testCase.age.toString());
      expect(data.valid).toBe(testCase.valid.toString());
    }
  });

  test('sollte von der Homepage zur Person API navigieren können', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Klicke auf den GET Link
    await page.locator('#link-display-api').click();
    
    // Prüfe, ob wir auf der richtigen Seite sind
    await expect(page).toHaveURL(/\/api\/display\?/);
    
    // Prüfe, ob JSON-Daten geladen wurden
    const content = await page.textContent('body');
    expect(content).toContain('Saga Norén');
    expect(content).toContain('Police investigator');
  });

  test('sollte API direkt über Request aufrufen können', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/api/display?name=TestUser&age=35&valid=true`);
    
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);
    
    const data = await response.json();
    expect(data.name).toBe('TestUser');
    expect(data.age).toBe('35');
    expect(data.valid).toBe('true');
  });

  test('sollte URL-Encoding für Sonderzeichen unterstützen', async ({ page }) => {
    const specialName = encodeURIComponent('Max Müller');
    await page.goto(`${BASE_URL}/api/display?name=${specialName}&age=28&valid=true`);
    await page.waitForLoadState('networkidle');

    const content = await page.textContent('body');
    const data = JSON.parse(content!);

    expect(data.name).toBeDefined();
  });
});