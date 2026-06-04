# Etsy Playwright Hybrid Automation Framework

This repository contains a complete Playwright automation framework built for Etsy using a hybrid approach that combines Page Object Model (POM), data-driven testing (DDT), keyword-driven testing (KDT), modular architecture, and behavior-driven style.

## Architecture Diagram

```
Framework Root
├── package.json
├── playwright.config.js
├── .env
├── pages/           # POM classes for each page
├── utils/           # Keywords, test data generators, helpers, API utilities
├── fixtures/        # Playwright fixture definitions
├── test-data/       # Static JSON data for DDT
└── tests/           # Behavior-driven test specs
    └── ddt/         # Data-driven test suites
```

## Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 18+ | Runtime |
| @playwright/test | ^1.44.0 | Browser automation and test runner |
| @faker-js/faker | ^8.0.0 | Dynamic test data generation |
| dotenv | ^16.0.0 | Environment configuration |
| allure-playwright | ^3.0.0 | Test reporting |

## Prerequisites

1. Node.js 18 or higher installed
2. Git installed
3. Allure CLI installed for report generation

## Installation

1. Clone the repository
2. Run `npm install`
3. Create a `.env` file using the provided template
4. Confirm `BASE_URL` is set to `https://www.etsy.com`
5. Confirm `TEST_EMAIL` and `TEST_PASSWORD` are valid credentials if login tests are executed
6. Run `npm test` to execute the test suite

## .env Configuration

| Variable | Description |
|----------|-------------|
| BASE_URL | Base URL for Etsy environment |
| TEST_EMAIL | Login email used by smoke and regression login tests |
| TEST_PASSWORD | Login password used by smoke and regression login tests |
| HEADLESS | Run browser headless when true |
| CI | Set to true when running in CI to enable retries |

## NPM Commands

| Command | Description |
|---------|-------------|
| `npm test` | Run full Playwright suite |
| `npm run test:headed` | Run tests in headed mode |
| `npm run test:chromium` | Run only Chromium project |
| `npm run test:firefox` | Run only Firefox project |
| `npm run test:webkit` | Run only WebKit project |
| `npm run test:smoke` | Run smoke tests tagged `@smoke` |
| `npm run test:regression` | Run regression tests tagged `@regression` |
| `npm run test:ddt` | Run data-driven tests in `tests/ddt/` |
| `npm run test:parallel` | Run tests with 4 workers |
| `npm run test:report` | Generate and open Allure report |
| `npm run clean` | Remove temporary reports and artifacts |

## Folder Structure

- `pages/` - Page object classes encapsulating locators and actions
- `utils/` - Keyword actions, test data generators, helper utilities, API helpers
- `fixtures/` - Playwright fixture layer exposing custom page objects
- `test-data/` - JSON input data for data-driven tests
- `tests/` - Behavior-driven specs with `beforeEach`, `afterEach`, and `test.step()` usage
- `tests/ddt/` - Data-driven tests dynamically generated from JSON arrays

## Framework Layers

- **POM**: Page objects isolate locators and actions from tests
- **DDT**: JSON files and faker-based generators provide deterministic and dynamic inputs
- **KDT**: Keyword utilities encapsulate reusable business actions
- **Fixtures**: Custom Playwright fixtures initialize page object instances and navigation state
- **Behavior-driven style**: Plain English `describe()` blocks and step-based action breakdowns

## How to Run Specific Suites

- Full suite: `npm test`
- Smoke suite: `npm run test:smoke`
- Regression suite: `npm run test:regression`
- Data-driven suite: `npm run test:ddt`
- Single file: `npx playwright test tests/01_registration.spec.js`

## Allure Report

1. Run tests to generate results
2. Run `npm run test:report`
3. View the generated report in the browser

## Test Coverage Table

| Module | File | TC Count | Tags |
|--------|------|----------|------|
| Registration | tests/01_registration.spec.js | 8 | @smoke, @regression |
| Login | tests/02_login.spec.js | 8 | @smoke, @regression |
| Products | tests/03_products.spec.js | 8 | @smoke, @regression |
| Cart | tests/04_cart.spec.js | 8 | @smoke, @regression |
| Checkout | tests/05_checkout.spec.js | 6 | @smoke, @regression |
| Search | tests/06_search.spec.js | 6 | @regression |
| Contact | tests/07_contactus.spec.js | 5 | @smoke, @regression |
| Subscription | tests/08_subscription.spec.js | 4 | @smoke, @regression |
| UI Validation | tests/09_ui_validation.spec.js | 6 | @smoke, @regression |
| DDT Search | tests/ddt/10_ddt_search.spec.js | 2 + dynamic | @regression |
| DDT Login | tests/ddt/11_ddt_login.spec.js | 1 + dynamic | @smoke, @regression |

## Keyword Reference

| Keyword | Parameters | Description |
|---------|------------|-------------|
| `doNavigate(page, path)` | page, path | Navigate to the given path and wait for DOM content loaded |
| `doSearch(page, keyword)` | page, keyword | Search Etsy from the home page and wait for results |
| `doLogin(page, email, password)` | page, email, password | Execute login flow and wait for redirect |
| `doLogout(page)` | page | Execute logout via account menu and wait for home page |
| `doAddToCart(page)` | page | Add current product to cart and wait for confirmation |
| `doNavigateToCart(page)` | page | Navigate to the cart page and verify load state |
| `doVerifyTitle(page, expectedText)` | page, expectedText | Assert page title contains expected text |
| `doVerifyURL(page, expectedPattern)` | page, expectedPattern | Assert current URL contains expected text |
| `doFillForm(page, formData)` | page, object | Fill a form using selector/value pairs |
| `doClickElement(page, locator, description)` | page, locator, description | Click a locator after waiting for visibility |
| `doVerifyVisible(page, locator, description)` | page, locator, description | Assert locator is visible |
| `doVerifyText(page, locator, expectedText)` | page, locator, expectedText | Assert locator contains expected text |
| `doScrollToBottom(page)` | page | Scroll the page to the bottom and wait |
| `doTakeScreenshot(page, name)` | page, name | Take a screenshot with a timestamped name |
| `doWaitForElement(page, locator, timeout)` | page, locator, timeout | Wait for an element to become visible |

## Known Limitations

- Etsy may enforce CAPTCHA or login protection that is not handled by this framework.
- Some selectors depend on Etsy page structure and may require updates if the site changes.
- Checkout tests may require a valid session and may not complete a real order.
- Contact and subscription validations may vary by region or feature rollout.

## Author

Author: Automated Framework Generator
License: MIT
