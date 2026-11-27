import { defineConfig } from '@playwright/test';

// Empty/synthetic desktop profiles only; no catalog servers or real screenshots.
export default defineConfig({
    testDir: './src',
    testMatch: 'cine-session-isolation.e2e.ts',
    workers: 1,
    retries: 0,
    timeout: 60000,
    outputDir: '../../tmp/cine-session-mission03/results',
    use: { trace: 'off', screenshot: 'off', video: 'off' },
});
