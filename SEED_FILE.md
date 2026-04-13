# Playwright POM Test Automation Seed File

## Project Structure Overview

```
project/
├── pages/                    # Page Object Model classes
│   ├── BasePage.js          # Optional base class with common methods
│   ├── LoginPage.js         # Login page POM
│   ├── SignupPage.js        # Registration page POM
│   └── [Feature]Page.js     # Feature-specific POM classes
├── tests/                   # Test specification files
│   ├── login.spec.js        # Login-related tests
│   ├── register.spec.js     # Registration-related tests
│   ├── e2e.spec.js          # End-to-end tests
│   └── [feature].spec.js    # Feature-specific tests
├── testdata/               # Test data files
│   └── User.json           # User test data
├── playwright.config.js    # Playwright configuration
└── package.json            # Dependencies
```

## POM Class Guidelines

### 1. Class Structure Template

```javascript
// pages/[Feature]Page.js
const { expect } = require('@playwright/test');

class [Feature]Page {
    constructor(page) {
        this.page = page;

        // Locator definitions - prefer data-qa attributes
        this.[elementName] = page.locator('[data-qa="[element-qa]"]');

        // Fallback to CSS selectors if data-qa not available
        this.[elementName] = page.locator('#element-id');
        this.[elementName] = page.locator('.css-class');
        this.[elementName] = page.locator('tag:has-text("Text")');

        // Complex selectors
        this.[elementName] = page.locator('parent-selector child-selector');
    }

    // Navigation methods
    async navigate() {
        await this.page.goto('[URL]', { waitUntil: 'domcontentloaded' });
        // Optional: Click navigation elements if needed
        await this.page.click('a:has-text("Navigate")');
    }

    // Action methods - descriptive names
    async [performAction]([parameters]) {
        await this.[elementLocator].[action]([value]);
        await this.page.waitForLoadState('networkidle');
    }

    // Verification methods - strong assertions
    async verify[ExpectedState]([parameters]) {
        await expect(this.[elementLocator]).toBeVisible();
        await expect(this.[elementLocator]).toHaveText('[expected-text]');
        await expect(this.[elementLocator]).toHaveValue('[expected-value]');
        await expect(this.[elementLocator]).toHaveAttribute('[attr]', '[value]');
    }

    // Helper methods for complex operations
    async [complexOperation]([parameters]) {
        // Step-by-step logic
        await this.[step1]();
        await this.[step2]();
        // Assertions
        await this.verify[ExpectedResult]();
    }
}

module.exports = [Feature]Page;
```

### 2. Locator Best Practices

```javascript
// ✅ Preferred: Data-qa attributes (stable, semantic)
this.emailInput = page.locator('input[data-qa="login-email"]');
this.submitButton = page.locator('button[data-qa="login-button"]');

// ✅ Good: Semantic selectors
this.loginLink = page.locator('a:has-text("Login")');
this.errorMessage = page.locator('p:has-text("Invalid credentials")');

// ⚠️ Avoid: Brittle selectors
this.formElement = page.locator('.form-group:nth-child(3)'); // Position-based

// ✅ Complex selectors when needed
this.cartItem = page.locator('tbody tr').nth(0); // First table row
this.productPrice = page.locator('.product-info .price').first();
```

### 3. Method Naming Conventions

```javascript
// Actions
async fillForm(fields)        // Fill multiple fields
async selectOption(value)     // Select dropdown option
async uploadFile(path)        // File upload
async submitForm()           // Form submission

// Verifications
async verifyPageLoaded()     // Page state verification
async verifyDataDisplayed()  // Data presence verification
async verifyErrorShown()     // Error state verification
async verifySuccessMessage() // Success confirmation

// Complex operations
async completePurchaseFlow() // Multi-step processes
async performSearch(query)   // Search operations
```

## Test File Guidelines

### 1. Test File Structure Template

```javascript
// tests/[feature].spec.js
import { test, expect } from '@playwright/test';
const [Feature]Page = require('../pages/[Feature]Page');
const [Other]Page = require('../pages/[Other]Page');

test.beforeEach(async ({ page }) => {
    // Ad blocking setup (if needed)
    await page.route('**/*doubleclick*', route => route.abort());
    await page.route('**/*.seedtag*', route => route.abort());
    await page.route('**/*google_vignette*', route => route.abort());
    await page.route('**/ads/**', route => route.abort());

    // Optional: Global navigation
    // await page.goto('https://example.com');
});

test.describe('[Feature] Tests', () => {
    test('TC01: [Clear test description]', async ({ page }) => {
        // Arrange
        const [feature]Page = new [Feature]Page(page);

        // Act
        await [feature]Page.navigate();
        await [feature]Page.[performAction]([parameters]);

        // Assert
        await [feature]Page.verify[ExpectedState]([parameters]);
    });

    test('TC02: [Another test scenario]', async ({ page }) => {
        // Similar structure
    });
});
```

### 2. Test Case Naming Convention

```javascript
// Format: TC[Number]: [Clear, descriptive title]
test('TC01: Verify user can login with valid credentials', async ({ page }) => {
    // Test implementation
});

test('TC02: Verify user cannot login with invalid credentials', async ({ page }) => {
    // Test implementation
});

test('TC03: Verify form validation displays appropriate error messages', async ({ page }) => {
    // Test implementation
});
```

### 3. Test Organization Patterns

```javascript
// Happy path tests first
test.describe('Positive Scenarios', () => {
    test('TC01: Successful [operation]', async ({ page }) => {
        // Implementation
    });
});

// Edge cases and error scenarios
test.describe('Negative Scenarios', () => {
    test('TC02: Invalid [input] handling', async ({ page }) => {
        // Implementation
    });
});

// API integration tests
test.describe('API Integration', () => {
    test('TC03: [API endpoint] verification', async ({ request }) => {
        // API test implementation
    });
});
```

## API Testing Guidelines

### 1. API Test Structure

```javascript
test('API01: [API endpoint] verification', async ({ request }) => {
    // Form data for POST requests
    const formData = new URLSearchParams();
    formData.append('key', 'value');

    // API request
    const response = await request.[method]('[endpoint]', {
        data: formData.toString(),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });

    // Response validation
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    expect(data.responseCode).toBe(200);
    expect(data.message).toContain('Expected message');
});
```

### 2. Common API Patterns

```javascript
// GET request
const response = await request.get('/api/endpoint');

// POST with form data
const formData = new URLSearchParams();
formData.append('email', 'test@example.com');
const response = await request.post('/api/login', {
    data: formData.toString(),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
});

// POST with JSON
const response = await request.post('/api/create', {
    data: { key: 'value' },
    headers: { 'Content-Type': 'application/json' }
});

// DELETE request
const response = await request.delete('/api/delete?id=123');
```

## Assertion Best Practices

### 1. Element State Assertions

```javascript
// Visibility
await expect(element).toBeVisible();
await expect(element).toBeHidden();

// Text content
await expect(element).toHaveText('Exact text');
await expect(element).toContainText('Partial text');

// Form elements
await expect(input).toHaveValue('expected value');
await expect(checkbox).toBeChecked();
await expect(select).toHaveValue('option-value');

// Attributes
await expect(element).toHaveAttribute('class', 'active');
await expect(link).toHaveAttribute('href', '/expected-path');
```

### 2. Page State Assertions

```javascript
// URL verification
await expect(page).toHaveURL('/expected-path');

// Title verification
await expect(page).toHaveTitle('Page Title');

// Element count
await expect(elements).toHaveCount(5);

// Complex conditions
await expect(element).toHaveClass(/active/); // Regex matching
```

## Test Data Management

### 1. Test Data Structure

```javascript
// testdata/User.json
{
  "validUser": {
    "name": "Test User",
    "email": "test@example.com",
    "password": "Test@123"
  },
  "invalidUser": {
    "email": "invalid",
    "password": "wrong"
  }
}
```

### 2. Dynamic Test Data

```javascript
// Generate unique data for each test run
const timestamp = Date.now();
const uniqueEmail = `test_${timestamp}@example.com`;
const uniqueName = `TestUser_${timestamp}`;
```

## Configuration Guidelines

### 1. Playwright Config

```javascript
// playwright.config.js
const config = {
  testDir: './tests',
  reporter: 'html',
  expect: {
    timeout: 40000 // 40 seconds for slower operations
  },
  use: {
    browserName: 'chromium',
    headless: false, // Set to true for CI
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    launchOptions: {
      args: ['--incognito', '--disable-extensions']
    }
  }
};
```

## Maintenance Guidelines

### 1. Regular Updates
- Review and update locators quarterly
- Test against new browser versions
- Update test data as needed
- Monitor API endpoint changes

### 2. Code Quality
- Use descriptive variable names
- Add comments for complex logic
- Keep methods focused on single responsibility
- Follow consistent formatting

### 3. Debugging Tips
- Use `await page.pause()` for interactive debugging
- Check locator accuracy with `await element.count()`
- Use `console.log()` for API response inspection
- Leverage Playwright's trace viewer

## Common Patterns to Avoid

```javascript
// ❌ Hard-coded waits
await page.waitForTimeout(5000);

// ✅ Wait for specific conditions
await expect(element).toBeVisible();

// ❌ Direct page interactions in tests
await page.click('#submit-btn');

// ✅ Use POM methods
await loginPage.submitLogin();

// ❌ No assertions
await page.fill('#email', 'test@example.com');

// ✅ Include verifications
await loginPage.fillEmail('test@example.com');
await expect(loginPage.emailInput).toHaveValue('test@example.com');
```

This seed file serves as a comprehensive reference for maintaining consistent, maintainable test automation following the established POM patterns in this project.