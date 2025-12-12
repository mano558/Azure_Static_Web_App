import { defineConfig, devices } from '@playwright/test';

/**
 * Komplette Playwright-Konfiguration für die Test-Suite
 * https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  // Testverzeichnis
  testDir: './tests',

  // Testdatei-Muster
  testMatch: '**/*.spec.ts',
  
  // Maximale Zeit, die ein Test laufen darf
  timeout: 30000,
  
  // Maximale Zeit für expect() Assertions
  expect: {
    timeout: 5000
  },
  
  // Parallele Testausführung
  fullyParallel: true,
  
  // Fehlgeschlagene Tests wiederholen
  retries: process.env.CI ? 2 : 0,
  
  // Anzahl der Worker für parallele Ausführung
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter-Konfiguration
  reporter: [
    ['html', { open: 'never' }],
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }]
  ],
  
  // Gemeinsame Einstellungen für alle Tests
  use: {
    // Basis-URL für alle Tests
    baseURL: 'https://calm-sand-05a7b1703.4.azurestaticapps.net',
    
    // Screenshots bei Fehlern
    screenshot: 'only-on-failure',
    
    // Videos bei Fehlern
    video: 'retain-on-failure',
    
    // Traces bei Fehlern
    trace: 'on-first-retry',
    
    // Browser-Kontext-Optionen
    viewport: { width: 1280, height: 720 },
    
    // Accept-Language Header
    locale: 'de-DE',
    
    // Timezone
    timezoneId: 'Europe/Berlin',
    
    // Ignoriere HTTPS-Fehler
    ignoreHTTPSErrors: true,
    
    // Navigation Timeout
    navigationTimeout: 30000,
    
    // Action Timeout
    actionTimeout: 10000,
  },

  // Projekte für verschiedene Browser
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    // Mobile Viewports
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },

    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },

    // Tablet Viewports
    {
      name: 'Tablet',
      use: {
        ...devices['iPad Pro'],
      },
    },
  ],

  // Webserver (optional - für lokale Entwicklung)
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});