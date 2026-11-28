import { expect, test } from '@playwright/test';
import { mockCatalog, addSource } from './cine-catalog.fixture';

test('adaptive catalogue categories personalize, restore and open live panels without persistent sidebars', async ({
    page,
}) => {
    page.setDefaultTimeout(12000);
    page.on('pageerror', (error) =>
        console.log('Synthetic navigation error:', error.message)
    );
    await mockCatalog(page);
    await page.goto('/workspace/dashboard');
    await expect(page.locator('app-empty-state')).toBeVisible();
    await addSource(page, 'Synthetic adaptive source A');
    console.log('Synthetic stage: source ready');
    const movies = page.locator(
        '.rail-links--labeled a[href="/workspace/library/movie"]'
    );
    await movies.click();
    console.log('Synthetic stage: movies ready');
    const bar = page.locator('app-adaptive-category-navigation');
    await expect(bar).toBeVisible();
    await expect(
        page.locator('app-workspace-shell-context-sidebar')
    ).toHaveCount(0);
    await expect(
        bar.getByRole('button', { name: 'Drama', exact: true })
    ).toBeEnabled();
    await bar.getByRole('button', { name: 'Drama', exact: true }).click();
    await expect(page.locator('.category-title')).toHaveText('Drama');
    console.log('Synthetic stage: quick category ready');
    await bar.locator('[data-test-id="adaptive-categories-open"]').click();
    const selector = page.locator(
        '[data-test-id="adaptive-category-selector"]'
    );
    await expect(selector).toBeVisible();
    await page.screenshot({ path: 'tmp/cine-adaptive-categories.png' });
    const search = selector.locator('.context-search input');
    await search.fill('Action');
    await expect(selector.locator('.category-item')).toHaveCount(1);
    await expect(selector.locator('.item-count')).toHaveText('10000');
    await expect(
        selector.getByRole('button', {
            name: /Ordenar categorias|Sort categories/,
        })
    ).toBeVisible();
    await expect(
        selector.getByRole('button', {
            name: /Gerenciar categorias|Manage categories/,
        })
    ).toBeVisible();
    await selector.locator('.category-item').click();
    await expect(selector).toHaveCount(0);
    await expect(page.locator('.category-title')).toHaveText('Action');
    console.log('Synthetic stage: full selector ready');
    await bar.locator('[data-test-id="adaptive-categories-customize"]').click();
    await expect(selector).toBeVisible();
    await selector
        .locator('.custom-list label')
        .filter({ hasText: 'Drama' })
        .locator('input')
        .uncheck();
    await selector.getByRole('button', { name: /^Fechar$|^Close$/ }).click();
    await expect(
        bar.getByRole('button', { name: 'Drama', exact: true })
    ).toHaveCount(0);
    await page.reload();
    console.log('Synthetic stage: personalization persisted');
    await expect(
        bar.getByRole('button', { name: 'Drama', exact: true })
    ).toHaveCount(0);
    await page
        .locator('.rail-links--labeled a[href="/workspace/library/series"]')
        .click();
    await expect(page).toHaveURL(/\/series/);
    await movies.click();
    await expect(page.locator('.category-title')).toHaveText('Action');
    await bar.getByRole('button', { name: /^Todos$|^All$/ }).click();
    console.log('Synthetic stage: last category restored');
    await expect(page).not.toHaveURL(/\/vod\/2/);
    await page.locator('app-grid-list mat-card').first().click();
    await page.locator('[data-testid="vod-favorite-toggle"]').click();
    await page
        .locator('.rail-links--labeled a[href="/workspace/global-favorites"]')
        .click();
    await expect(
        page.locator('app-workspace-shell-context-sidebar')
    ).toHaveCount(0);
    const filters = page.locator('.content-toggle');
    await expect(filters.locator('mat-button-toggle')).toHaveCount(4);
    await filters.getByRole('radio', { name: /^Filmes$|^Movies$/ }).click();
    await expect(page.locator('app-unified-grid-tab')).toHaveCount(1);
    await filters.getByRole('radio', { name: /^Todos$|^All$/ }).click();
    await expect(page.locator('.collection-content--all')).toBeVisible();
    await page.screenshot({ path: 'tmp/cine-adaptive-favorites.png' });
    console.log('Synthetic stage: favorites ready');
    await page
        .locator('.rail-links--labeled a[href="/workspace/library/live"]')
        .click();
    await expect(bar).toBeVisible();
    await expect(bar.locator('.quick-categories')).toHaveCount(0);
    await expect(
        page.locator('app-workspace-shell-context-sidebar')
    ).toHaveCount(0);
    const body = page.locator('.workspace-body');
    const before = await body.boundingBox();
    await bar.locator('[data-test-id="adaptive-categories-open"]').click();
    await expect(selector).toBeVisible();
    await expect(selector.locator('.context-search input')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(selector).toHaveCount(0);
    await bar.locator('[data-test-id="adaptive-categories-open"]').click();
    await page
        .locator('.cdk-overlay-backdrop')
        .click({ position: { x: 2, y: 2 } });
    await expect(selector).toHaveCount(0);
    await bar.locator('[data-test-id="adaptive-categories-open"]').click();
    await selector.locator('.category-item').first().click();
    await expect(selector).toHaveCount(0);
    expect(await body.boundingBox()).toEqual(before);
    await page.setViewportSize({ width: 390, height: 844 });
    await movies.click();
    await expect(bar).toBeVisible();
    await bar.locator('[data-test-id="adaptive-categories-open"]').click();
    await expect(selector).toBeVisible();
    const mobileSelector = await selector.boundingBox();
    expect(mobileSelector?.width).toBeLessThanOrEqual(390);
    await page.screenshot({ path: 'tmp/cine-adaptive-phone.png' });
    await selector.getByRole('button', { name: /^Fechar$|^Close$/ }).click();
    await expect(selector).toHaveCount(0);
});
