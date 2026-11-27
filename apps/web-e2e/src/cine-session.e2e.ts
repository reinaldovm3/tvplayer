import { expect, test } from '@playwright/test';

test('Cine Session first run, library navigation and ambient preference', async ({
    page,
}) => {
    await page.goto('/workspace/dashboard');
    await expect(
        page.getByRole('heading', { name: 'Sua próxima sessão começa aqui.' })
    ).toBeVisible();
    await expect(page.locator('body')).toHaveClass(/dark-theme/);
    await expect(page).toHaveTitle('CINE SESSION PLAYER');
    await expect(page.locator('[data-test-id=dashboard-hero]')).toHaveCount(0);
    await expect(
        page.locator('[data-test-id=dashboard-movies-rail]')
    ).toHaveCount(0);
    const toggle = page.locator('[data-test-id=cine-ambient-toggle]');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(toggle).toBeEnabled();
    await page.reload();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');

    for (const [kind, heading] of [
        ['live', 'TV ao vivo'],
        ['movie', 'Filmes'],
        ['series', 'Séries'],
    ]) {
        await page
            .locator(
                `.rail-links--labeled a[href="/workspace/library/${kind}"]`
            )
            .click();
        await expect(
            page.getByRole('heading', { name: heading, exact: true })
        ).toBeVisible();
        await expect(page.locator('app-state-view')).toBeVisible();
    }
    await page.setViewportSize({ width: 900, height: 720 });
    await expect(page.locator('.rail-link-label').first()).toBeHidden();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(
        page.locator('.rail-footer a[routerlink="/workspace/settings"]')
    ).toBeVisible();
    await page.goto('/workspace/settings/appearance');
    await expect(
        page.locator('[data-test-id=settings-container]')
    ).toBeVisible();
    await page.locator('[data-test-id=LIGHT_THEME]').click();
    await expect(page.locator('body')).toHaveClass(/light-theme/);
    await page.locator('[data-test-id=DARK_THEME]').click();
    await expect(page.locator('body')).toHaveClass(/dark-theme/);
});

test('synthetic M3U import and favorites still feed the Home without invented programmes', async ({
    page,
}) => {
    await page.route('https://media.example.test/**', (route) => route.abort());
    await page.route('**/cine-artwork.svg', (route) =>
        route.fulfill({
            contentType: 'image/svg+xml',
            headers: { 'access-control-allow-origin': '*' },
            body: '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#984c30"/><circle cx="320" cy="180" r="90" fill="#dca060"/></svg>',
        })
    );
    await page.goto('/workspace/dashboard');
    await page.locator('app-empty-state app-state-view button').first().click();
    const dialog = page.locator('mat-dialog-container');
    await dialog
        .getByRole('radio', { name: 'Arquivo M3U', exact: true })
        .click();
    await page.setInputFiles('input[type=file]', {
        name: 'cine-demo.m3u',
        mimeType: 'audio/x-mpegurl',
        buffer: Buffer.from(
            '#EXTM3U\n#EXTINF:-1 tvg-id="demo-live" tvg-logo="http://localhost:4200/cine-artwork.svg" group-title="Demonstração",Canal demonstração\nhttps://media.example.test/live.m3u8\n'
        ),
    });
    await dialog
        .getByRole('button', {
            name: 'Adicionar lista de reprodução',
            exact: true,
        })
        .click();
    const channel = page
        .locator('[data-test-id=channel-item]')
        .filter({ hasText: 'Canal demonstração' });
    await expect(channel).toBeVisible();
    await channel.hover();
    await channel.locator('.favorite-button').click();
    await expect(channel.locator('.favorite-button')).toHaveAttribute(
        'aria-pressed',
        'true'
    );
    await page.reload();
    await expect(channel.locator('.favorite-button')).toHaveAttribute(
        'aria-pressed',
        'true'
    );
    await page
        .locator('.rail-links--labeled a[href="/workspace/dashboard"]')
        .click();
    // Upstream only features a live channel when it has a current EPG programme.
    // This source intentionally has no guide: keep the favourite rail, no fake hero.
    await expect(
        page.locator('[data-test-id=dashboard-live-favorites-rail]')
    ).toContainText('Canal demonstração');
    await expect(page.locator('[data-test-id=dashboard-hero]')).toHaveCount(0);
    await page.reload();
    await expect(
        page.locator('[data-test-id=dashboard-live-favorites-rail]')
    ).toContainText('Canal demonstração');
});
