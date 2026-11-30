import { defineConfig } from '@playwright/test';
import navigation from './playwright.cine-navigation.config';
export default defineConfig({
    ...navigation,
    testMatch: ['cine-issue09.e2e.ts', 'cine-episodes.e2e.ts'],
    outputDir: '../../tmp/issue09-e2e',
});
