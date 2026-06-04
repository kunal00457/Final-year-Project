# QUICK START GUIDE - Error Prevention

## 🚀 First Time Setup (Do This Once)

```powershell
# 1. Run automatic setup
pwsh .\setup-and-fix-errors.ps1

# 2. Verify everything is ready
npm run validate

# 3. Install browsers
npm run browsers:install
```

---

## ✅ Before Every Test Run

```powershell
# Check environment and configuration
npm run env:check

# Validate all dependencies
npm run validate
```

---

## 🧪 Running Tests

### Basic Commands
```powershell
# Run all tests (with validation)
npm test

# Run with browser visible
npm run test:headed

# Run smoke tests only
npm run test:smoke

# Run regression tests only
npm run test:regression

# Run specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Run in parallel (faster)
npm run test:parallel

# Debug mode
npm run test:debug

# Verbose output
npm run test:verbose
```

---

## 📊 Viewing Results

```powershell
# View HTML report
npm run report:html

# Generate Allure report
npm run test:report
```

---

## 🧹 Cleanup

```powershell
# Delete old test results
npm run clean

# Delete only screenshots
npm run clean:screenshots
```

---

## ⚠️ Common Issues & Quick Fixes

| Error | Quick Fix |
|-------|-----------|
| **Variable workspaceFolder error** | Reopen folder: `code .` |
| **Base URL not found** | Check `.env` file has BASE_URL |
| **Module not found** | Run `npm install && npm run browsers:install` |
| **Permission denied** | Run PowerShell as Administrator |
| **Port already in use** | Wait a moment or restart terminal |
| **Screenshot directory error** | Run `npm run setup` |
| **Test email/password missing** | Add to `.env` file |

---

## 📋 Pre-Test Checklist

- [ ] `.env` file has correct values
- [ ] `npm install` completed
- [ ] `npx playwright install` completed
- [ ] No errors from `npm run validate`
- [ ] `test-results` directory exists
- [ ] Internet connection working

---

## 🔍 Detailed Troubleshooting

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for complete error guide.

---

## 📁 File Structure

```
project/
├── .env                          # Environment variables
├── mcp.json                      # MCP configuration
├── playwright.config.js          # Test configuration
├── package.json                  # Dependencies
├── setup-and-fix-errors.ps1      # Automated setup
├── utils/
│   ├── keywords.js               # Reusable test keywords
│   └── pre-test-validator.js     # Pre-test validation
├── pages/                        # Page objects
├── fixtures/                     # Test fixtures
├── tests/                        # Test files
├── test-data/                    # Test data JSON files
└── test-results/                 # Generated results
    ├── screenshots/              # Failed test screenshots
    ├── videos/                   # Test videos
    └── traces/                   # Debug traces
```

---

## 🆘 Still Having Issues?

1. **Run setup script again**:
   ```powershell
   pwsh .\setup-and-fix-errors.ps1
   ```

2. **Check validation**:
   ```powershell
   npm run validate
   ```

3. **Reinstall dependencies**:
   ```powershell
   npm install
   npm run browsers:install
   ```

4. **Check environment**:
   ```powershell
   npm run env:check
   ```

5. **Read detailed guide**:
   See [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

**Last Updated**: June 4, 2026  
**Framework**: Playwright v1.60.0  
**Node Version**: v18+
