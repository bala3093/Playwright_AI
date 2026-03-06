# Playwright AI Test Automation Project

This is a Playwright test automation project created for end-to-end testing.

## Project Structure

```
Playwright_AI/
├── tests/              # Test files
│   └── example.spec.js # Example test file
├── playwright.config.js # Playwright configuration
├── package.json        # Project dependencies and scripts
├── .gitignore         # Git ignore file
└── README.md          # This file
```

## Prerequisites

- Node.js (version 18 or higher)
- npm

## Installation

Dependencies are already installed. If you need to reinstall:

```bash
npm install
```

## Running Tests

### Run all tests
```bash
npm test
```

### Run tests in headed mode (see the browser)
```bash
npm run test:headed
```

### Run tests in UI mode (interactive)
```bash
npm run test:ui
```

### Run tests in debug mode
```bash
npm run test:debug
```

### Show test report
```bash
npm run report
```

## Configuration

The project is configured to run tests across three browsers:
- Chromium
- Firefox
- WebKit (Safari)

You can modify the configuration in `playwright.config.js`.

## Writing Tests

Create new test files in the `tests/` directory with the `.spec.js` extension.

Example test:
```javascript
const { test, expect } = require('@playwright/test');

test('my test', async ({ page }) => {
  await page.goto('https://example.com');
  await expect(page).toHaveTitle(/Example/);
});
```

## Documentation

- [Playwright Documentation](https://playwright.dev/)
- [Playwright API Reference](https://playwright.dev/docs/api/class-playwright)
- [Best Practices](https://playwright.dev/docs/best-practices)
