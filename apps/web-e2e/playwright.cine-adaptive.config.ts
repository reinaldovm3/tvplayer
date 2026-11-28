import { defineConfig } from '@playwright/test';
import navigation from './playwright.cine-navigation.config';
export default defineConfig({
    ...navigation,
    testMatch: 'cine-adaptive.e2e.ts',
    outputDir: '../../tmp/cine-adaptive-e2e',
});
