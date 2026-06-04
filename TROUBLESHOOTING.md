# Playwright Etsy Framework - Error Troubleshooting Guide

## Quick Fix: Run Setup Script First
```powershell
pwsh .\setup-and-fix-errors.ps1
```

---

## Common Errors & Solutions

### 1. **Environment Variable Errors**

#### Error: `BASE_URL environment variable not set`
**Cause**: Missing or incorrect `.env` file

**Fix**:
```env
BASE_URL=https://www.etsy.com
TEST_EMAIL=your-email@gmail.com
TEST_PASSWORD=your-password
HEADLESS=true
CI=false
```

#### Error: `TEST_EMAIL or TEST_PASSWORD undefined`
**Cause**: Credentials not in `.env`

**Fix**: Add valid credentials to `.env` file

---

### 2. **Directory Errors**

#### Error: `test-results folder not found`
**Cause**: Directories haven't been created

**Fix**: Manually create or run setup script
```powershell
New-Item -ItemType Directory -Path "test-results/screenshots"
New-Item -ItemType Directory -Path "test-results/videos"
New-Item -ItemType Directory -Path "test-results/traces"
```

#### Error: `EACCES: Permission denied` for screenshots
**Cause**: test-results folder has no write permissions

**Fix**: 
```powershell
# Check permissions
Get-Acl "test-results" | Format-List

# Reset permissions
Repair-Path "test-results"
```

---

### 3. **Dependency Errors**

#### Error: `Cannot find module 'playwright'`
**Cause**: Dependencies not installed

**Fix**:
```powershell
npm install
npx playwright install
```

#### Error: `Module not found: @playwright/test`
**Cause**: Playwright not properly installed

**Fix**:
```powershell
npm install --save-dev @playwright/test@latest
npx playwright install
```

#### Error: `allure-playwright module not found`
**Cause**: Allure plugin missing

**Fix**:
```powershell
npm install --save-dev allure-playwright
```

---

### 4. **Browser Errors**

#### Error: `Browser not found` or `Chromium not found`
**Cause**: Playwright browsers not installed

**Fix**:
```powershell
npx playwright install
npx playwright install-deps  # Install system dependencies
```

#### Error: `Port 3000 already in use`
**Cause**: Another process using the port

**Fix**:
```powershell
# Find and kill process
Get-Process | Where-Object {$_.Handles -gt 500} | Stop-Process -Force

# Or specify different port
npx playwright test --port=3001
```

---

### 5. **Navigation Errors**

#### Error: `Timeout waiting for navigation`
**Cause**: Page takes too long to load or URL is wrong

**Fix**:
- Verify `BASE_URL` in `.env` is correct
- Increase timeout in `playwright.config.js`:
```javascript
timeout: 60000, // Increase from 30000
```

#### Error: `net::ERR_CONNECTION_REFUSED`
**Cause**: Website is down or BASE_URL is wrong

**Fix**:
- Check BASE_URL in `.env`
- Test connection: `curl https://www.etsy.com`
- Verify internet connection

---

### 6. **Fixture Errors**

#### Error: `Fixture not found`
**Cause**: fixtures/pageFixtures.js missing or broken imports

**Fix**: Verify all page files exist:
```powershell
# Should exist:
pages/HomePage.js
pages/LoginPage.js
pages/SearchPage.js
pages/ProductDetailPage.js
pages/CartPage.js
```

#### Error: `Cannot find module ../pages/HomePage`
**Cause**: Page object file deleted or path wrong

**Fix**: Check file exists or fix import path in `fixtures/pageFixtures.js`

---

### 7. **Test Data Errors**

#### Error: `Cannot find module ../test-data/users.json`
**Cause**: Test data file missing

**Fix**: Create missing files:
```powershell
New-Item -ItemType File "test-data/users.json"
```

**Add valid JSON content**:
```json
[
  {
    "id": 1,
    "email": "test@example.com",
    "password": "Test@12345",
    "firstName": "Test",
    "lastName": "User"
  }
]
```

---

### 8. **Configuration Errors**

#### Error: `Variable workspaceFolder can not be resolved`
**Cause**: VS Code workspace not properly opened

**Fix**:
```powershell
# Close VS Code
# Open folder properly
code "c:\Users\kunal\OneDrive\Desktop\Final year Project"
```

#### Error: `Cannot find playwright.config.js`
**Cause**: Config file missing or incorrect path

**Fix**: Verify file exists in project root:
```powershell
Test-Path "playwright.config.js"
```

---

### 9. **Allure Report Errors**

#### Error: `Allure command not found`
**Cause**: Allure not installed

**Fix**:
```powershell
# Install Allure globally
npm install -g allure-commandline

# Or use via npm
npm run test:report
```

#### Error: `allure-results folder is empty`
**Cause**: Tests haven't run or failed to generate results

**Fix**: Run tests first
```powershell
npm test
```

---

### 10. **GitHub Actions / CI Errors**

#### Error: `CI variable not recognized`
**Cause**: Environment not set in CI

**Fix**: Update `.env` or add to GitHub Actions:
```yaml
env:
  CI: 'true'
  BASE_URL: 'https://www.etsy.com'
```

---

## Before Running Tests - Checklist

- [ ] Node.js installed: `node --version`
- [ ] npm installed: `npm --version`
- [ ] `.env` file exists with correct values
- [ ] `npm install` completed
- [ ] `npx playwright install` completed
- [ ] Test directories exist: `test-results/`, `test-results/screenshots/`, etc.
- [ ] All page objects exist in `pages/` folder
- [ ] `playwright.config.js` exists
- [ ] `fixtures/pageFixtures.js` exists
- [ ] VS Code workspace opened as folder

---

## Quick Command Reference

```powershell
# Full setup
pwsh .\setup-and-fix-errors.ps1

# Run tests
npm test

# Run specific tests
npm run test:smoke
npm run test:regression
npm run test:chromium

# Generate reports
npm run test:report

# Clean old results
npm run clean

# Headed mode (see browser)
npm run test:headed

# View HTML report
npx playwright show-report
```

---

## Still Having Issues?

1. **Check Node/npm versions**:
```powershell
node --version
npm --version
```

2. **Reinstall everything**:
```powershell
npm run clean
rm -r node_modules
npm install
npx playwright install
```

3. **Check file permissions**:
```powershell
Get-Item test-results | Get-Acl
```

4. **View detailed logs**:
```powershell
npm test -- --debug
```

5. **Check for port conflicts**:
```powershell
netstat -ano | findstr :3000
```

---

Generated: June 4, 2026
Last Updated: Playwright v1.60.0
