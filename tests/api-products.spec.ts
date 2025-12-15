import { test, expect } from '@playwright/test';

const BASE_URL = 'https://calm-sand-05a7b1703.4.azurestaticapps.net';

type Product = {
  id: number;
  name: string;
  description?: string;
  quantity?: number | string;
};

test.describe('Products API Tests', () => {
  test('sollte Products GET API aufrufen und JSON-Daten zurückgeben', async ({ page }) => {
    // Zur API navigieren
    await page.goto(`${BASE_URL}/api/product`);

    // Warte darauf, dass die Seite geladen ist
    await page.waitForLoadState('networkidle');

    // Prüfe, ob JSON-Daten vorhanden sind
    const content = await page.textContent('body');
    expect(content).toBeTruthy();

    // Parse JSON und validiere Struktur
    const jsonData = JSON.parse(content!) as Product[];
    expect(Array.isArray(jsonData)).toBeTruthy();
    expect(jsonData.length).toBeGreaterThan(0);

    // Validiere erste Produkt-Eigenschaften
    const firstProduct = jsonData[0];
    expect(firstProduct).toHaveProperty('id');
    expect(firstProduct).toHaveProperty('name');
    expect(firstProduct).toHaveProperty('description');
    expect(firstProduct).toHaveProperty('quantity');
  });

  test('sollte spezifische Produkte mit korrekten Daten enthalten', async ({ page }) => {
    await page.goto(`${BASE_URL}/api/product`);
    await page.waitForLoadState('networkidle');

    const content = await page.textContent('body');
    const products = JSON.parse(content!) as Product[];

    // Prüfe auf spezifische Produkte
    const fragola = products.find((p) => p.name === 'Fragola');
    expect(fragola).toBeTruthy();
    expect(fragola.id).toBe(10);
    expect(fragola.description).toContain('fragola');

    const ciliegie = products.find((p) => p.name === 'Ciliegie');
    expect(ciliegie).toBeTruthy();
    expect(ciliegie.id).toBe(20);

    const mela = products.find((p) => p.name === 'Mela');
    expect(mela).toBeTruthy();
    expect(mela.id).toBe(30);

    const pera = products.find((p) => p.name === 'Pera');
    expect(pera).toBeTruthy();
    expect(pera.id).toBe(40);

    const arancia = products.find((p) => p.name === 'Arancia');
    expect(arancia).toBeTruthy();
    expect(arancia.id).toBe(50);
  });

  test('sollte von der Homepage zur Products API navigieren können', async ({ page }) => {
    await page.goto(BASE_URL);

    // Klicke auf den GET Link
    await page.locator('#link-product-api').click();

    // Prüfe, ob wir auf der richtigen Seite sind
    await expect(page).toHaveURL(`${BASE_URL}/api/product`);

    // Prüfe, ob JSON-Daten geladen wurden
    const content = await page.textContent('body');
    expect(content).toContain('Fragola');
    expect(content).toContain('Ciliegie');
  });

  test('sollte alle Produkte in italienischer Sprache haben', async ({ page }) => {
    await page.goto(`${BASE_URL}/api/product`);
    await page.waitForLoadState('networkidle');

    const content = await page.textContent('body');
    const products = JSON.parse(content!) as Product[];

    // Prüfe, ob alle Produktnamen italienisch sind
    const italianNames = ['Fragola', 'Ciliegie', 'Mela', 'Pera', 'Arancia'];

    products.forEach((product) => {
      expect(italianNames).toContain(product.name);
    });
  });

  test('sollte alle Produkte eine Quantity haben', async ({ page }) => {
    await page.goto(`${BASE_URL}/api/product`);
    await page.waitForLoadState('networkidle');

    const content = await page.textContent('body');
    const products = JSON.parse(content!) as Product[];

    products.forEach((product) => {
      expect(product.quantity).toBeDefined();
      expect(Number(product.quantity)).toBeGreaterThanOrEqual(1);
    });
  });

  test('sollte konsistente ID-Struktur haben', async ({ page }) => {
    await page.goto(`${BASE_URL}/api/product`);
    await page.waitForLoadState('networkidle');

    const content = await page.textContent('body');
    const products = JSON.parse(content!) as Product[];

    // Prüfe, ob IDs in 10er-Schritten sind
    const expectedIds = [10, 20, 30, 40, 50];
    const actualIds = products.map((p) => p.id).sort((a, b) => a - b);

    expect(actualIds).toEqual(expectedIds);
  });

  test('sollte bei direktem API-Aufruf ohne Fehler laden', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/api/product`);

    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);

    const data = await response.json();
    expect(Array.isArray(data)).toBeTruthy();
    expect(data.length).toBe(5);
  });
});
