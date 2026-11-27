import { expect, test, type Locator } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { rasterTextContrast } from './ui-consistency.fixture';
import { setSwitch } from './e2e-helpers';

const captures = join(
    process.cwd(),
    process.env['CINE_SESSION_SCREENSHOTS_DIR'] ?? 'tmp/cine-02b-screenshots'
);

async function expectReadableWhenSettled(text: Locator): Promise<void> {
    // Existing route/hero fades must finish before sampling steady-state text.
    await expect
        .poll(() =>
            text.evaluate((node) => {
                let opacity = 1;
                for (
                    let element: Element | null = node;
                    element;
                    element = element.parentElement
                ) {
                    opacity *= Number(getComputedStyle(element).opacity);
                }
                return opacity;
            })
        )
        .toBe(1);
    expect(await rasterTextContrast(text)).toBeGreaterThanOrEqual(4.5);
}

test('synthetic VOD details retain cinematic metadata and local playback', async ({
    page,
}) => {
    test.setTimeout(60_000);
    await page.route('https://api.themoviedb.org/**', (route) => {
        const movie = {
            id: 900000001,
            title: 'Horizonte de teste',
            original_title: 'Horizonte de teste',
            release_date: '2026-01-01',
            overview:
                'Conteúdo sintético para validar a composição cinematográfica.',
            runtime: 90,
            vote_count: 100,
            vote_average: 7,
            poster_path: '/cine-poster.svg',
            backdrop_path: '/cine-backdrop.svg',
            genres: [{ id: 18, name: 'Drama' }],
            credits: { cast: [], crew: [] },
            videos: { results: [] },
        };
        const pathname = new URL(route.request().url()).pathname;
        return route.fulfill({
            contentType: 'application/json',
            body: JSON.stringify(
                pathname.endsWith('/search/movie')
                    ? { results: [movie] }
                    : pathname.endsWith('/movie/900000001')
                      ? movie
                      : { results: [] }
            ),
        });
    });
    await page.route('https://image.tmdb.org/**', (route) =>
        route.fulfill({
            contentType: 'image/svg+xml',
            body: '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200"><rect width="800" height="1200" fill="#39232c"/><circle cx="400" cy="460" r="210" fill="#b84e53"/><path d="M0 900L400 600L800 900V1200H0Z" fill="#171717"/></svg>',
        })
    );
    const clip = readFileSync(
        join(__dirname, 'fixtures/playback/episode.webm')
    );
    await page.route('https://media.example.test/**', (route) =>
        route.fulfill({ contentType: 'video/webm', body: clip })
    );
    await page.goto('/workspace/settings/tmdb');
    await setSwitch(
        page.locator('[data-test-id=tmdb-enabled] [role=switch]'),
        true
    );
    await page
        .locator('[data-test-id=tmdb-api-key]')
        .fill('synthetic-test-key');
    const save = page.getByRole('button', {
        name: 'Salvar alterações',
        exact: true,
    });
    await save.click();
    await expect(save).toBeHidden();
    await page.goto('/workspace/dashboard');
    await page.locator('app-empty-state app-state-view button').first().click();
    const dialog = page.getByRole('dialog');
    await dialog
        .getByRole('radio', { name: 'Arquivo M3U', exact: true })
        .click();
    await page.setInputFiles('input[type=file]', {
        name: 'cine-synthetic-vod.m3u',
        mimeType: 'audio/x-mpegurl',
        buffer: Buffer.from(
            '#EXTM3U\n#EXTINF:-1 group-title="Synthetic movies",Horizonte de teste (2026)\nhttps://media.example.test/horizonte.mp4\n'
        ),
    });
    await dialog
        .getByRole('button', {
            name: 'Adicionar lista de reprodução',
            exact: true,
        })
        .click();
    await page
        .locator('[data-test-id=channel-item]')
        .filter({ hasText: 'Horizonte de teste' })
        .click();
    const detail = page.locator('app-m3u-vod-detail');
    await expect(detail.locator('.details__description')).toContainText(
        'Conteúdo sintético'
    );
    await detail
        .getByRole('button', { name: 'Fechar reprodutor', exact: true })
        .click();
    const play = detail.locator('app-detail-action-button .play-btn').first();
    await expect(play).toBeVisible();
    await expectReadableWhenSettled(play.locator('.play-btn__label'));
    await page.evaluate(() => document.fonts.ready);
    await mkdir(captures, { recursive: true });
    await page.mouse.move(1300, 700);
    await page.screenshot({
        path: join(captures, 'vod-details-synthetic.png'),
        animations: 'disabled',
    });
    await play.click();
    const video = detail.locator('video').first();
    await expect(video).toBeVisible();
    await expect
        .poll(() =>
            video.evaluate((element: HTMLVideoElement) => element.currentTime)
        )
        .toBeGreaterThan(0.2);
});

test('Cine Session first run, library navigation and ambient preference', async ({
    page,
}) => {
    await page.goto('/workspace/dashboard');
    await expect(
        page.getByRole('heading', { name: 'Sua próxima sessão começa aqui.' })
    ).toBeVisible();
    await expect(page.locator('body')).toHaveClass(/dark-theme/);
    await expect(page).toHaveTitle('CINE SESSION PLAYER');
    await page.evaluate(() => document.fonts.ready);
    await expect(page.locator('.cine-brand__wordmark')).toBeVisible();
    expect(
        await page
            .locator('.cine-brand img')
            .evaluateAll((images) =>
                images.every(
                    (image) => (image as HTMLImageElement).naturalWidth > 0
                )
            )
    ).toBe(true);
    await expect(
        page.getByText('Sua biblioteca IPTV em um só lugar', { exact: true })
    ).toHaveCount(0);
    expect(
        await page
            .locator('body')
            .evaluate((body) =>
                getComputedStyle(body).getPropertyValue('--app-font-family')
            )
    ).toContain('Figtree');
    await mkdir(captures, { recursive: true });
    await page.screenshot({
        path: join(captures, 'home-empty-dark.png'),
        animations: 'disabled',
    });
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
    await expect(page.locator('.cine-brand__mark')).toBeVisible();
    await expect(page.locator('.cine-brand__wordmark')).toBeHidden();
    await page.screenshot({
        path: join(captures, 'library-compact.png'),
        animations: 'disabled',
    });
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
    const saveTheme = page.getByRole('button', {
        name: 'Salvar alterações',
        exact: true,
    });
    await saveTheme.click();
    await expect(saveTheme).toBeHidden();
    await page.setViewportSize({ width: 1440, height: 960 });
    await page.goto('/workspace/dashboard');
    await expect(page.locator('body')).toHaveClass(/light-theme/);
    await expect(page.locator('.cine-brand__wordmark')).toBeVisible();
    await expectReadableWhenSettled(
        page.locator(
            '.rail-links--labeled a[href="/workspace/dashboard"] .rail-link-label'
        )
    );
    await page.screenshot({
        path: join(captures, 'home-empty-light.png'),
        animations: 'disabled',
    });
    await page.goto('/workspace/settings/appearance');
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
    await page.screenshot({
        path: join(captures, 'home-synthetic-favorite.png'),
        animations: 'disabled',
    });
    await expectReadableWhenSettled(
        page.locator(
            '.rail-links--labeled a[href="/workspace/dashboard"] .rail-link-label'
        )
    );
    await page
        .locator('.rail-links--labeled a[href="/workspace/library/movie"]')
        .click();
    const sources = page.locator('[data-test-id=cine-library-sources]');
    await expect(sources.getByRole('link')).toHaveCount(1);
    await expect(sources).toContainText('cine-demo');
    await page.mouse.move(1300, 700);
    await expect(page.locator('.mat-mdc-tooltip-show')).toHaveCount(0);
    await page.screenshot({
        path: join(captures, 'source-selector-synthetic.png'),
        animations: 'disabled',
    });
    await sources.getByRole('link').click();
    await expect(channel).toBeVisible();
});
