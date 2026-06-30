# Frontend Testing

Run from `gestobra-frontend`:

```bash
npm install
npm test -- --watch=false
```

Build:

```bash
npm run build
```

## Current Coverage

- App bootstrap smoke test.
- Token storage.
- Auth guard and role guard.
- Client, project, worker, material, supplier, purchase, progress, task and daily-log validation tests.
- File upload validation.
- Status and stock badges.
- Budget usage bar.
- Report table rendering.

## Environment Note

In this desktop environment, Node/NPM execution has been blocked by Windows group policy error `1260`, and `node_modules` is not installed. Run the commands above on a machine or CI runner without that restriction.

## CI

The GitHub Actions workflow installs dependencies, runs tests in Chrome Headless and builds the application.
