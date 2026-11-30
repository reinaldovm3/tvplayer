import { expect, test } from '@playwright/test';
import { mockCatalog, addSource } from './cine-catalog.fixture';
import { setSwitch } from './e2e-helpers';

test('sidebar mode persists, temporary expansion and keyboard navigation preserve Discover access', async ({
    page,
}) => {
    await mockCatalog(page);
    await page.goto('/workspace/dashboard');
    const rail = page.locator('app-workspace-shell-rail');
    const mode = rail.locator('[data-test-id="rail-mode-toggle"]');
    const expand = rail.locator('[data-test-id="rail-expand-toggle"]');
    const discover = rail.locator('a[href="/workspace/discover"]');
    await expect(discover).toBeVisible();
    const hrefs = await rail
        .locator('nav a')
        .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(hrefs.indexOf('/workspace/discover')).toBe(
        hrefs.indexOf('/workspace/dashboard') + 1
    );
    await mode.focus();
    await page.keyboard.press('Enter');
    await expect(mode).toHaveAttribute('aria-pressed', 'true');
    expect((await rail.boundingBox())?.width).toBe(64);
    await expect(discover.locator('.rail-link-label')).toBeHidden();
    await discover.focus();
    await expect(discover).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/workspace\/discover$/);
    await expect(discover).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('app-state-view')).toBeVisible();
    await expand.click();
    await expect(expand).toHaveAttribute('aria-expanded', 'true');
    expect((await rail.boundingBox())?.width).toBe(188);
    await expect(discover.locator('.rail-link-label')).toBeVisible();
    await page.reload();
    await expect(mode).toHaveAttribute('aria-pressed', 'true');
    await expect(expand).toHaveAttribute('aria-expanded', 'false');
    await mode.click();
    await expect(mode).toHaveAttribute('aria-pressed', 'false');
    await page.reload();
    expect((await rail.boundingBox())?.width).toBe(188);
    await addSource(page, 'Synthetic source A');
    await page.route('https://api.themoviedb.org/3/discover/movie**', (route) =>
        route.fulfill({
            json: {
                page: 1,
                total_pages: 1,
                results: [
                    {
                        id: 901,
                        title: 'Synthetic movie 0',
                        release_date: '',
                        poster_path: null,
                    },
                    {
                        id: 902,
                        title: 'Synthetic absent title',
                        release_date: '',
                        poster_path: null,
                    },
                ],
            },
        })
    );
    await page.goto('/workspace/settings/tmdb');
    await setSwitch(
        page.locator('[data-test-id="tmdb-enabled"] [role="switch"]'),
        true
    );
    await page
        .locator('input[formControlName="apiKey"]')
        .fill('synthetic-api-key');
    await page
        .getByRole('button', { name: /Save changes|Salvar altera/ })
        .click();
    await discover.click();
    await expect(page).toHaveURL(/workspace\/xtreams\/[^/]+\/discover$/);
    await expect(page.locator('app-discover-view')).toBeVisible();
    await expect(discover).toHaveAttribute('aria-current', 'page');
    const results = page.locator('app-title-results');
    await expect(results.locator('.title-results__card')).toHaveCount(1);
    await expect(results.locator('.title-results__card')).toContainText(
        'Synthetic movie 0'
    );
    await results.getByRole('button', { name: /^(Todos|All)$/ }).click();
    await expect(results.locator('.title-results__card')).toHaveCount(2);
    const activeDiscoverUrl = page.url();
    await addSource(page, 'Synthetic source B');
    await page.goto(activeDiscoverUrl);
    await expect(page.locator('app-discover-view')).toBeVisible();
    await discover.click();
    await expect(page).toHaveURL(activeDiscoverUrl);
    await page.goto('/workspace/dashboard');
    await page.evaluate(() =>
        localStorage.removeItem('playlist-switcher:last-active-playlist-id')
    );
    await page.reload();
    await discover.click();
    await expect(page).toHaveURL(/workspace\/discover$/);
    await expect(
        page.locator('[data-test-id="cine-library-sources"] a')
    ).toHaveCount(2);
    await page.setViewportSize({ width: 600, height: 850 });
    await expect(discover).toBeVisible();
    await expect(mode).toBeHidden();
    await expect(rail.locator('a[href="/workspace/settings"]')).toBeVisible();
});
