import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './src',
    testMatch: ['cine-navigation.e2e.ts', 'cine-session-filled-home.e2e.ts'],
    workers: 1,
    retries: 0,
    timeout: 90000,
    outputDir: '../../tmp/mission05a-e2e',
    use: {
        channel: 'chrome',
        baseURL: 'http://localhost:4200',
        viewport: { width: 1440, height: 900 },
        trace: 'off',
        screenshot: 'off',
        video: 'off',
    },
});
