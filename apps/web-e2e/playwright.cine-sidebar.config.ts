import { defineConfig } from '@playwright/test';
import navigation from './playwright.cine-navigation.config';
export default defineConfig({
    ...navigation,
    testMatch: 'cine-sidebar.e2e.ts',
    outputDir: '../../tmp/cine-sidebar-e2e',
});
