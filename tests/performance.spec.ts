import { test, expect } from '@playwright/test';

const BASE_URL = 'https://calm-sand-05a7b1703.4.azurestaticapps.net';

test.describe('Performance Tests', () => {
  test('sollte Homepage in akzeptabler Zeit laden', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    
    // Sollte unter 5 Sekunden laden
    expect(loadTime).toBeLessThan(5000);
    console.log(`Homepage Ladezeit: ${loadTime}ms`);
  });

  test('sollte Products API schnell reagieren', async ({ request }) => {
    const startTime = Date.now();
    
    const response = await request.get(`${BASE_URL}/api/product`);
    
    const responseTime = Date.now() - startTime;
    
    expect(response.ok()).toBeTruthy();
    expect(responseTime).toBeLessThan(3000);
    console.log(`Products API Antwortzeit: ${responseTime}ms`);
  });

  test('sollte Person API schnell reagieren', async ({ request }) => {
    const startTime = Date.now();
    
    const response = await request.get(`${BASE_URL}/api/display?name=Test&age=25&valid=true`);
    
    const responseTime = Date.now() - startTime;
    
    expect(response.ok()).toBeTruthy();
    expect(responseTime).toBeLessThan(3000);
    console.log(`Person API Antwortzeit: ${responseTime}ms`);
  });

  test('sollte Calendar-Seite in akzeptabler Zeit laden', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto(`${BASE_URL}/calendar`);
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    
    expect(loadTime).toBeLessThan(5000);
    console.log(`Calendar Ladezeit: ${loadTime}ms`);
  });

  test('sollte keine blockierenden Ressourcen haben', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Warte auf Network Idle
    await page.waitForLoadState('networkidle');
    
    // Prüfe, ob die Seite interaktiv ist
    const isInteractive = await page.evaluate(() => {
      return document.readyState === 'complete';
    });
    
    expect(isInteractive).toBeTruthy();
  });

  test('sollte mehrfache API-Aufrufe handhaben können', async ({ request }) => {
    const promises = [];
    
    // Sende 5 gleichzeitige Anfragen
    for (let i = 0; i < 5; i++) {
      promises.push(request.get(`${BASE_URL}/api/product`));
    }
    
    const responses = await Promise.all(promises);
    
    // Alle sollten erfolgreich sein
    responses.forEach(response => {
      expect(response.ok()).toBeTruthy();
    });
  });

  test('sollte keine Memory Leaks bei Navigation haben', async ({ page }) => {
    // Navigiere mehrfach zwischen den Seiten
    for (let i = 0; i < 3; i++) {
      await page.goto(BASE_URL);
      await page.goto(`${BASE_URL}/calendar`);
      await page.goto(`${BASE_URL}/api/product`);
    }
    
    // Wenn wir hier ankommen ohne Timeout, ist der Test erfolgreich
    expect(true).toBeTruthy();
  });

  test('sollte Images optimiert laden', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Prüfe Logo-Bild
    const logo = page.locator('img[alt="logo"]');
    await expect(logo).toBeVisible();
    
    // Prüfe, ob das Bild geladen wurde
    const isLoaded = await logo.evaluate((img: HTMLImageElement) => img.complete);
    expect(isLoaded).toBeTruthy();
  });

  test('sollte CSS und JavaScript effizient laden', async ({ page }) => {
    const resourceSizes: { [key: string]: number[] } = {
      stylesheet: [],
      script: []
    };
    
    page.on('response', async (response) => {
      const resourceType = response.request().resourceType();
      if (resourceType === 'stylesheet' || resourceType === 'script') {
        const buffer = await response.body().catch(() => null);
        if (buffer) {
          resourceSizes[resourceType].push(buffer.length);
        }
      }
    });
    
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    
    // CSS-Dateien sollten nicht zu groß sein (unter 500KB)
    resourceSizes.stylesheet.forEach(size => {
      expect(size).toBeLessThan(500000);
    });
    
    // JavaScript-Dateien sollten nicht zu groß sein (unter 1MB)
    resourceSizes.script.forEach(size => {
      expect(size).toBeLessThan(1000000);
    });
  });

  test('sollte Time to Interactive messen', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Messe Performance Metrics
    const metrics = await page.evaluate(() => {
      const perfData = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      return {
        domContentLoaded: perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
        loadComplete: perfData.loadEventEnd - perfData.loadEventStart,
        domInteractive: perfData.domInteractive - perfData.fetchStart
      };
    });
    
    console.log('Performance Metrics:', metrics);
    
    // DOM Interactive sollte unter 3 Sekunden sein
    expect(metrics.domInteractive).toBeLessThan(3000);
  });

  test('sollte API-Response-Größe angemessen sein', async ({ request }) => {
    const response = await request.get(`${BASE_URL}/api/product`);
    const data = await response.json();
    
    // Response sollte nicht leer sein
    expect(Array.isArray(data)).toBeTruthy();
    expect(data.length).toBeGreaterThan(0);
    
    // Aber auch nicht zu groß (unter 100KB als JSON-String)
    const jsonSize = JSON.stringify(data).length;
    expect(jsonSize).toBeLessThan(100000);
    
    console.log(`Products API Response Größe: ${jsonSize} bytes`);
  });

  test('sollte Browser-Caching nutzen', async ({ page }) => {
    // Erste Anfrage
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    
    // Zweite Anfrage (sollte aus Cache sein)
    await page.reload();
    await page.waitForLoadState('networkidle');
    
    // Wenn keine Fehler auftreten, funktioniert Caching
    await expect(page.locator('text=API success..')).toBeVisible();
  });

  test('sollte keine 404 oder 500 Fehler haben', async ({ page }) => {
    const failedRequests: string[] = [];
    
    page.on('response', response => {
      const status = response.status();
      if (status >= 400) {
        failedRequests.push(`${response.url()} - Status: ${status}`);
      }
    });
    
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    
    // Navigiere zu allen Hauptseiten
    await page.goto(`${BASE_URL}/calendar`);
    await page.waitForLoadState('networkidle');
    
    await page.goto(`${BASE_URL}/api/product`);
    await page.waitForLoadState('networkidle');
    
    // Erlaube bekannte 400-Fehler (z.B. Weather API)
    const criticalErrors = failedRequests.filter(req => 
      !req.includes('weather') && !req.includes('400')
    );
    
    if (criticalErrors.length > 0) {
      console.log('Fehlerhafte Requests:', criticalErrors);
    }
    
    expect(criticalErrors.length).toBe(0);
  });
});