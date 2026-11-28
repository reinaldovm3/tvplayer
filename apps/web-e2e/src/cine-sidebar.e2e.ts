import { expect, test } from '@playwright/test';
import { mockCatalog, addSource } from './cine-catalog.fixture';

test('issue 1 source management, contextual search, keyboard and all source methods remain accessible', async ({
    page,
}) => {
    page.setDefaultTimeout(15000);
    await mockCatalog(page);
    await page.goto('/workspace/dashboard');
    await expect(page.locator('app-empty-state')).toBeVisible();
    const rail = page.locator('app-workspace-shell-rail');
    await expect(rail.locator('app-workspace-shell-header')).toHaveCount(0);
    await expect(
        rail.locator('[data-test-id="header-add-source"]')
    ).toHaveCount(0);
    await page
        .locator('.rail-links--labeled a[href="/workspace/sources"]')
        .click();
    await expect(
        page.locator('app-workspace-shell-context-sidebar')
    ).toHaveCount(0);
    const add = page.locator('[data-test-id="sources-page-add"]');
    await expect(add).toBeVisible();
    await add.focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('mat-dialog-container');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('[data-source-method]')).toHaveCount(6);
    for (const [method, child] of [
        ['file', 'app-file-upload'],
        ['text', 'app-text-import'],
        ['stalker', 'app-stalker-portal-import'],
        ['xtream', 'app-xtream-code-import'],
        ['auto', 'app-auto-import'],
        ['url', 'app-url-upload'],
    ]) {
        await dialog.locator(`[data-source-method="${method}"]`).click();
        await expect(dialog.locator(child)).toBeVisible();
    }
    await dialog
        .locator('input[formControlName="playlistUrl"]')
        .fill('not-a-url');
    await dialog.locator('input[formControlName="playlistUrl"]').blur();
    await expect(
        dialog.getByRole('button', {
            name: /Adicionar lista de reprodu|Add playlist/,
        })
    ).toBeDisabled();
    await page.screenshot({
        path: 'tmp/issue-1-add-source.png',
        animations: 'disabled',
    });
    await dialog.getByRole('button', { name: /^Cancelar$|^Cancel$/ }).click();
    await expect(dialog).toHaveCount(0);
    await addSource(page, 'Synthetic source A');
    await page
        .locator('.rail-links--labeled a[href="/workspace/sources"]')
        .click();
    await expect(page.locator('.side-list--horizontal')).toBeVisible();
    const typePositions = await page
        .locator('.side-list--horizontal [data-filter]')
        .evaluateAll((buttons) =>
            buttons
                .filter(
                    (button) =>
                        !button
                            .getAttribute('data-filter')
                            ?.startsWith('status-')
                )
                .map((button) => ({
                    x: button.getBoundingClientRect().x,
                    y: button.getBoundingClientRect().y,
                }))
        );
    expect(typePositions).toHaveLength(4);
    expect(
        typePositions.every(
            (position) => Math.abs(position.y - typePositions[0].y) < 2
        )
    ).toBe(true);
    expect(typePositions[3].x).toBeGreaterThan(typePositions[0].x);
    await expect(page.locator('.sources-count')).toHaveText('1');
    await expect(page.locator('app-source-row .source-row--dense')).toHaveCount(
        1
    );
    await page.locator('[data-filter="stalker"]').click();
    await expect(page.locator('.sources-empty')).toBeVisible();
    await page.locator('[data-filter="xtream"]').click();
    await expect(page.locator('app-source-row')).toHaveCount(1);
    const contextual = page.locator(
        '.workspace-content-frame app-workspace-shell-header'
    );
    const search = contextual.locator('#workspace-shell-search-input');
    await expect(search).toBeVisible();
    await search.fill('No matching synthetic source');
    await search.press('Enter');
    await expect(page.locator('.sources-empty')).toBeVisible();
    await search.fill('');
    await search.press('Enter');
    await expect(page.locator('app-source-row')).toHaveCount(1);
    await page.locator('app-source-row .source-row__body').focus();
    await page.screenshot({
        path: 'tmp/issue-1-sources.png',
        animations: 'disabled',
    });
    await page.locator('app-source-row .source-row__more').click();
    await expect(
        page.getByRole('menuitem', { name: /Editar|Edit/ })
    ).toBeVisible();
    await expect(
        page.getByRole('menuitem', { name: /Remover|Remove/ })
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await page
        .locator('.rail-links--labeled a[href="/workspace/library/movie"]')
        .click();
    await expect(contextual.locator('app-playlist-switcher')).toBeVisible();
    await expect(
        contextual.locator('[data-test-id="workspace-header-back"]')
    ).toBeVisible();
    await expect(
        contextual.locator('#workspace-shell-search-input')
    ).toBeVisible();
    await expect(rail.locator('#workspace-shell-search-input')).toHaveCount(0);
    await contextual.locator('.command-trigger').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.mouse.move(0, 0);
    await expect(page.locator('.mat-mdc-tooltip')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.screenshot({
        path: 'tmp/issue-1-catalogue.png',
        animations: 'disabled',
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page
        .locator('.rail-links--labeled a[href="/workspace/sources"]')
        .click();
    await expect(add).toBeVisible();
    await expect(page.locator('.side-list--horizontal')).toBeVisible();
    await page.screenshot({
        path: 'tmp/issue-1-phone.png',
        animations: 'disabled',
    });
});
