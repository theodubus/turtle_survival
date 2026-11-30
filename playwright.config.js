import { defineConfig } from '@playwright/test';

// Le test de fumée seul : Playwright ne lance pas les tests de vitest, et
// vitest ne lance pas celui-ci (`npm run test:fumee`, hors de `npm test`).
export default defineConfig({
    testDir: 'tests',
    testMatch: 'fumee.spec.js',
    timeout: 60_000,
    retries: 0,
    forbidOnly: !!process.env.CI,
    reporter: 'list',
    use: {
        browserName: 'chromium',
        headless: true,
        trace: 'off',
    },
});
