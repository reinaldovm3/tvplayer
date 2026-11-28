import { expect, test } from '@playwright/test';
import { mockCatalog, addSource } from './cine-catalog.fixture';

test('zero compatible sources retains navigation and clean Home', async ({
    page,
}) => {
    await page.goto('/workspace/dashboard');
    await expect(page.locator('app-empty-state')).toBeVisible();
    for (const kind of ['movie', 'series', 'live']) {
        await page
            .locator(
                `.rail-links--labeled a[href="/workspace/library/${kind}"]`
            )
            .click();
        await expect(
            page.locator('[data-test-id="cine-library"]')
        ).toBeVisible();
    }
    await expect(
        page.locator('.workspace-header, .rail-context-region')
    ).toHaveCount(0);
    expect(
        await page
            .locator('app-workspace-shell-header')
            .evaluate((node) => !!node.closest('.workspace-content-frame'))
    ).toBe(true);
    await page.setViewportSize({ width: 390, height: 844 });
    const sources = page.locator(
        '.rail-links--labeled a[href="/workspace/sources"]'
    );
    await sources.scrollIntoViewIfNeeded();
    await sources.click();
    await expect(page).toHaveURL(/workspace\/sources/);
    const settings = page.locator(
        '.rail-shortcut[routerlink="/workspace/settings"]'
    );
    await settings.scrollIntoViewIfNeeded();
    await expect(settings).toBeVisible();
    await settings.click();
    await expect(page.locator('form').first()).toBeVisible();
    await expect(
        page.locator(
            '[data-test-id="toggle-dashboard-rail-recently-watched-live"], [data-test-id="toggle-dashboard-rail-recent-sources"]'
        )
    ).toHaveCount(0);
});

test('single source enters catalogues; categories fold/search; multiple sources retain choice', async ({
    page,
}) => {
    await mockCatalog(page);
    await page.goto('/workspace/dashboard');
    await expect(page.locator('app-empty-state')).toBeVisible();
    await addSource(page, 'Synthetic source A');
    for (const [kind, section] of [
        ['series', 'series'],
        ['live', 'live'],
        ['movie', 'vod'],
    ]) {
        const link = page.locator(
            `.rail-links--labeled a[href="/workspace/library/${kind}"]`
        );
        await link.click();
        await expect(page).toHaveURL(
            new RegExp(`/workspace/xtreams/[^/]+/${section}`)
        );
        await expect(link).toHaveAttribute('aria-current', 'page');
    }
    const categories = page.locator('app-workspace-context-category-view');
    await expect(
        categories.getByRole('button', { name: /Drama/ }).first()
    ).toBeVisible();
    await expect(categories).not.toContainText('Filmes |');
    await page
        .locator('app-workspace-context-panel .context-header__action')
        .first()
        .click();
    const search = page.locator('.context-search input');
    await search.fill('Action');
    await expect(categories.getByRole('button', { name: /Drama/ })).toHaveCount(
        0
    );
    await expect(
        categories.getByRole('button', { name: /Action/ })
    ).toBeVisible();
    await search.fill('');
    await categories.getByRole('button', { name: /Drama/ }).first().click();
    await expect(page.locator('.category-title')).toHaveText('Drama');
    await expect(
        page.locator('.rail-links--labeled a[href="/workspace/library/movie"]')
    ).toHaveAttribute('aria-current', 'page');
    await page.locator('[data-test-id="context-hide-categories"]').click();
    await expect(
        page.locator('[data-test-id="context-show-categories"]')
    ).toBeVisible();
    await page.locator('[data-test-id="context-show-categories"]').click();
    await expect(search).toBeVisible();
    await page.screenshot({ path: 'tmp/mission05a-catalog.png' });
    await page.locator('app-grid-list mat-card').first().click();
    await expect(
        page.locator('[data-testid="vod-favorite-toggle"]')
    ).toBeVisible();
    await expect(
        page.locator('.rail-links--labeled a[href="/workspace/library/movie"]')
    ).toHaveAttribute('aria-current', 'page');
    await page.locator('[data-test-id="workspace-header-back"]').click();
    await expect(page.locator('.category-title')).toHaveText('Drama');
    await page
        .locator('.rail-links--labeled a[href="/workspace/sources"]')
        .click();
    await addSource(page, 'Synthetic source B');
    await page
        .locator('.rail-links--labeled a[href="/workspace/library/movie"]')
        .click();
    await expect(page.locator('.cine-library__sources a')).toHaveCount(2);
    await page
        .locator('.rail-links--labeled a[href="/workspace/dashboard"]')
        .click();
    await expect(
        page.locator(
            '[data-test-id="dashboard-recent-live-rail"], [data-test-id="dashboard-recent-sources-rail"]'
        )
    ).toHaveCount(0);
    await expect(
        page.locator('.workspace-header, .rail-context-region')
    ).toHaveCount(0);
});
