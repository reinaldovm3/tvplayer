import { expect, test } from '@playwright/test';
import { mockCatalog, addSource } from './cine-catalog.fixture';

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
    await discover.click();
    await expect(page).toHaveURL(/workspace\/xtreams\/[^/]+\/discover$/);
    await expect(page.locator('app-discover-view')).toBeVisible();
    await expect(discover).toHaveAttribute('aria-current', 'page');
    await addSource(page, 'Synthetic source B');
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
