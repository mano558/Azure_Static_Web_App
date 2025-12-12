# Playwright Test-Suite für Azure Static Web App

Komplette E2E-Test-Suite für die Azure Static Web App unter `https://calm-sand-05a7b1703.4.azurestaticapps.net/`

## 📋 Übersicht

Diese Test-Suite deckt folgende Bereiche ab:

- ✅ **Homepage Tests** - UI-Elemente, Layout, Links
- ✅ **Products API Tests** - REST API-Funktionalität
- ✅ **Person API Tests** - Parameterübergabe und Datenvalidierung
- ✅ **Calendar Tests** - Interaktive Kalender-Komponente
- ✅ **Navigation Tests** - Browser-Navigation und Routing
- ✅ **Accessibility Tests** - WCAG-Konformität und Tastaturnavigation
- ✅ **Performance Tests** - Ladezeiten und API-Response-Zeiten
- ✅ **E2E Integration Tests** - Komplette User Flows

## 🚀 Installation

### Voraussetzungen

- Node.js (Version 18 oder höher)
- npm oder yarn

### Setup

1. **Projekt initialisieren:**

```bash
npm init -y
```

2. **Playwright installieren:**

```bash
npm install -D @playwright/test @types/node typescript
```

3. **Browser installieren:**

```bash
npx playwright install
```

## 📁 Projektstruktur

```
.
├── tests/
│   ├── homepage.spec.ts              # Homepage UI-Tests
│   ├── api-products.spec.ts          # Products API Tests
│   ├── api-person.spec.ts            # Person API Tests
│   ├── calendar.spec.ts              # Calendar Tests
│   ├── navigation.spec.ts            # Navigation Tests
│   ├── accessibility.spec.ts         # Accessibility Tests
│   ├── performance.spec.ts           # Performance Tests
│   └── e2e-integration.spec.ts       # E2E Integration Tests
├── playwright.config.ts              # Playwright Konfiguration
├── package.json                      # NPM Dependencies
└── README.md                         # Diese Datei
```

## 🧪 Tests Ausführen

### Alle Tests ausführen

```bash
npm test
```

### Tests mit UI-Modus

```bash
npm run test:ui
```

### Tests im Debug-Modus

```bash
npm run test:debug
```

### Tests mit Browser-Ansicht

```bash
npm run test:headed
```

### Spezifische Test-Dateien

```bash
# Homepage Tests
npm run test:homepage

# API Tests
npm run test:api

# Calendar Tests
npm run test:calendar

# Navigation Tests
npm run test:navigation

# Accessibility Tests
npm run test:accessibility

# Performance Tests
npm run test:performance

# E2E Integration Tests
npm run test:e2e
```

### Browser-spezifische Tests

```bash
# Nur Chrome/Chromium
npm run test:chrome

# Nur Firefox
npm run test:firefox

# Nur Safari/WebKit
npm run test:webkit

# Mobile Browser
npm run test:mobile

# Tablet
npm run test:tablet
```

## 📊 Test-Reports

Nach der Testausführung wird automatisch ein HTML-Report generiert:

```bash
npm run test:report
```

Der Report wird im Browser geöffnet und zeigt:
- Testresultate
- Screenshots bei Fehlern
- Traces für Debugging
- Performance-Metriken

## 🔧 Konfiguration

Die Konfiguration befindet sich in `playwright.config.ts`:

- **Timeout:** 30 Sekunden pro Test
- **Retries:** 2 Wiederholungen bei Fehlern (nur in CI)
- **Workers:** Parallele Ausführung
- **Browser:** Chrome, Firefox, Safari, Mobile
- **Screenshots:** Bei Fehlern
- **Videos:** Bei Fehlern

## 📝 Test-Kategorien

### 1. Homepage Tests (`homepage.spec.ts`)
- Seitenaufbau und -struktur
- UI-Elemente (Buttons, Links, Texte)
- Footer-Informationen
- Login-Buttons
- Responsive Design

### 2. Products API Tests (`api-products.spec.ts`)
- GET-Request Funktionalität
- JSON-Datenvalidierung
- Produktliste (5 italienische Früchte)
- Daten-Konsistenz
- API-Response-Struktur

### 3. Person API Tests (`api-person.spec.ts`)
- Query-Parameter-Verarbeitung
- JSON-Response-Struktur
- Dynamische Daten (Name, Alter, Status)
- Saga Norén Character-Daten
- URL-Encoding

### 4. Calendar Tests (`calendar.spec.ts`)
- Kalender-UI-Elemente
- Monats-Navigation
- Tag-Auswahl
- Wetter-Suchfeld
- Echtzeit-Uhr
- Responsive Layout

### 5. Navigation Tests (`navigation.spec.ts`)
- Seiten-zu-Seiten-Navigation
- Browser Vor/Zurück
- Externe Links
- Login-Button-URLs
- URL-Validierung

### 6. Accessibility Tests (`accessibility.spec.ts`)
- Tastaturnavigation
- ARIA-Labels
- Semantisches HTML
- Alt-Texte
- Focus-Management
- Touch-Target-Größen

### 7. Performance Tests (`performance.spec.ts`)
- Ladezeiten
- API-Response-Zeiten
- Resource-Größen
- Time to Interactive
- Caching
- Memory Leaks

### 8. E2E Integration Tests (`e2e-integration.spec.ts`)
- Komplette User Flows
- Multi-Tab-Szenarien
- Cross-Page-Interaktionen
- Session-Persistenz
- Error-Handling

## 🎯 Test-Metriken

Die Test-Suite umfasst:
- **85+ individuelle Tests**
- **8 Test-Dateien**
- **6 Browser-Konfigurationen**
- **3 Device-Typen** (Desktop, Tablet, Mobile)

## 🐛 Debugging

### Test in Playwright Inspector debuggen:

```bash
npm run test:debug
```

### Spezifischen Test debuggen:

```bash
npx playwright test homepage.spec.ts --debug
```

### Test-Code generieren (Record & Playback):

```bash
npm run test:codegen
```

## 📸 Screenshots und Videos

- Screenshots werden bei fehlgeschlagenen Tests automatisch erstellt
- Videos werden bei Fehlern aufgezeichnet
- Traces können für detailliertes Debugging verwendet werden

Speicherorte:
- `test-results/` - Test-Ergebnisse, Screenshots, Videos
- `playwright-report/` - HTML-Report

## ⚙️ CI/CD Integration

Beispiel für GitHub Actions:

```yaml
name: Playwright Tests
on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - uses: actions/setup-node@v3
      with:
        node-version: 18
    - name: Install dependencies
      run: npm ci
    - name: Install Playwright Browsers
      run: npx playwright install --with-deps
    - name: Run Playwright tests
      run: npm test
    - uses: actions/upload-artifact@v3
      if: always()
      with:
        name: playwright-report
        path: playwright-report/
```

## 🔍 Bekannte Einschränkungen

- Login-Funktionalität ist nicht vollständig testbar (externe OAuth-Provider)
- Weather API kann 400-Fehler werfen (externe Abhängigkeit)
- Console-Warnung "Cannot read properties of null (reading 'identityProvider')" ist bekannt

## 📚 Weitere Ressourcen

- [Playwright Dokumentation](https://playwright.dev)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Azure Static Web Apps](https://azure.microsoft.com/services/app-service/static/)

## 🤝 Beitragen

1. Fork das Repository
2. Erstelle einen Feature-Branch (`git checkout -b feature/AmazingFeature`)
3. Commit deine Änderungen (`git commit -m 'Add some AmazingFeature'`)
4. Push zum Branch (`git push origin feature/AmazingFeature`)
5. Öffne einen Pull Request

## 📄 Lizenz

ISC License

## 👤 Autor

Entwickelt für die Azure Static Web App Test-Automatisierung

## 🎉 Quick Start

```bash
# Alles auf einmal
npm install
npx playwright install
npm test

# Oder mit UI
npm run test:ui
```

---

**Happy Testing! 🚀**