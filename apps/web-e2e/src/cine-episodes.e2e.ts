import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setSwitch } from './e2e-helpers';
import {
    configureMockProviderBackend,
    interceptProviderTargetRegistration,
} from './provider-target-route';

async function openSyntheticSeries(page: Page) {
    await configureMockProviderBackend(page);
    await interceptProviderTargetRegistration(page);
    const episodes = (season: number) =>
        Array.from({ length: 24 }, (_, index) => ({
            id: String(season * 100 + index),
            season,
            episode_num: index + 1,
            title: `Synthetic episode ${season}-${index + 1}${index === 0 ? ' extended synthetic title'.repeat(8) : ''}`,
            container_extension: 'mp4',
            info: {
                duration_secs: 120,
                plot: 'Synthetic episode synopsis with extended text for scrolling and expansion. '.repeat(
                    18
                ),
            },
        }));
    await page.route('https://api.themoviedb.org/**', (route) =>
        route.fulfill({ json: { results: [] } })
    );
    const clip = readFileSync(
        join(process.cwd(), 'apps/web-e2e/src/fixtures/playback/episode.webm')
    );
    await page.route('https://provider.example.test/series/**', (route) =>
        route.fulfill({ body: clip, contentType: 'video/webm' })
    );
    await page.route('http://localhost:3000/xtream**', (route) => {
        const action = new URL(route.request().url()).searchParams.get(
            'action'
        );
        const payload = action?.endsWith('_categories')
            ? [
                  {
                      category_id: '1',
                      category_name: 'Synthetic category',
                      parent_id: 0,
                  },
              ]
            : action === 'get_series'
              ? [
                    {
                        series_id: 601,
                        name: 'Synthetic series',
                        cover: '',
                        category_id: '1',
                    },
                ]
              : action === 'get_series_info'
                ? {
                      info: {
                          name: 'Synthetic series',
                          cover: '',
                          plot: 'Synthetic synopsis.',
                          genre: 'Drama',
                      },
                      seasons: [
                          { season_number: 1, name: 'Season 1' },
                          { season_number: 2, name: 'Season 2' },
                      ],
                      episodes: { '1': episodes(1), '2': episodes(2) },
                  }
                : action === 'get_vod_streams' || action === 'get_live_streams'
                  ? []
                  : {
                        user_info: {
                            auth: 1,
                            status: 'Active',
                            username: 'synthetic',
                            password: 'synthetic',
                            allowed_output_formats: ['mp4'],
                        },
                        server_info: {
                            url: 'provider.example.test',
                            port: '443',
                            server_protocol: 'https',
                        },
                    };
        return route.fulfill({ json: { type: 'XTREAM_RESPONSE', payload } });
    });
    await page.setViewportSize({ width: 1600, height: 1000 });
    await page.goto('/workspace/dashboard');
    await page
        .locator('.rail-links--labeled a[href="/workspace/sources"]')
        .click();
    await page.locator('[data-test-id="sources-page-add"]').click();
    const dialog = page.locator('mat-dialog-container');
    await dialog.getByRole('radio', { name: /Xtream/ }).click();
    await dialog.locator('#title').fill('Synthetic episode source');
    await dialog.locator('#serverUrl').fill('https://provider.example.test');
    await dialog.locator('#username').fill('synthetic');
    await dialog.locator('#password').fill('synthetic');
    await dialog
        .getByRole('button', {
            name: /Adicionar lista de reprodu|Add playlist/,
        })
        .click();
    await expect(dialog).toHaveCount(0);
    await page
        .locator('.rail-links--labeled a[href="/workspace/library/series"]')
        .click();
    await page.locator('[data-test-id="adaptive-categories-open"]').click();
    await page
        .locator('.category-item')
        .filter({ hasText: 'Synthetic category' })
        .click();
    await page.locator('app-grid-list mat-card').first().click();
}

test('episode header keeps series and episode metadata across fullscreen transitions', async ({
    page,
}) => {
    await openSyntheticSeries(page);
    await page.locator('app-season-container .episode-item').nth(1).click();
    const player = page.locator('app-portal-inline-player');
    const heading = player.locator('.player-shell__heading');
    await expect(heading.locator('.player-shell__eyebrow')).toHaveText(
        /Reproduzindo agora|Now playing/i
    );
    await expect(heading.locator('.player-shell__title')).toHaveText(
        'Synthetic series'
    );
    await expect(heading.locator('.player-shell__episode-meta')).toHaveText(
        'S01E02 · Synthetic episode 1-2'
    );
    const video = await player.locator('video').elementHandle();
    await player.locator('app-web-player-view').hover();
    await player
        .getByRole('button', { name: /Enter fullscreen|Entrar.*tela/i })
        .click();
    await expect
        .poll(() => page.evaluate(() => !!document.fullscreenElement))
        .toBe(true);
    const overlay = player.locator(
        '[data-test-id="player-controls-media-title"]'
    );
    await expect(overlay.locator('.player-controls__title-primary')).toHaveText(
        'Synthetic series'
    );
    await expect(
        overlay.locator('.player-controls__title-secondary')
    ).toHaveText('S01E02 · Synthetic episode 1-2');
    await expect(overlay.locator('.player-controls__episode-code')).toHaveText(
        'S01E02'
    );
    await player
        .getByRole('button', { name: /Exit fullscreen|Sair.*tela/i })
        .click();
    await expect
        .poll(() => page.evaluate(() => !!document.fullscreenElement))
        .toBe(false);
    await expect(overlay).toHaveCount(0);
    await expect(heading.locator('.player-shell__title')).toHaveText(
        'Synthetic series'
    );
    await expect(heading.locator('.player-shell__episode-meta')).toHaveText(
        'S01E02 · Synthetic episode 1-2'
    );
    expect(
        await video?.evaluate((el) => el === document.querySelector('video'))
    ).toBe(true);
});

test('series panel reserves a column, scrolls independently, switches seasons/episodes and falls back vertically', async ({
    page,
}) => {
    await openSyntheticSeries(page);
    const detailEpisodes = page.locator('app-season-container');
    await expect(detailEpisodes.locator('.episode-item')).toHaveCount(24);
    await detailEpisodes.locator('.episode-item').first().click();
    const player = page.locator('app-portal-inline-player');
    const dock = player.locator('.player-shell__episode-dock');
    const viewport = player.locator('.player-shell__viewport');
    const toggle = player.locator('[data-test-id="inline-episodes-toggle"]');
    await expect(dock).toBeVisible();
    await expect
        .poll(async () => {
            const [video, panel] = await Promise.all([
                viewport.boundingBox(),
                dock.boundingBox(),
            ]);
            return (
                !!video &&
                !!panel &&
                panel.x >= video.x + video.width - 1 &&
                Math.abs(panel.y - video.y) < 2
            );
        })
        .toBe(true);
    const list = dock.locator('.episode-panel__list');
    const videoNode = await player.locator('video').elementHandle();
    const beforeExpansion = await viewport.boundingBox();
    const synopsis = dock.locator('app-expandable-text').first();
    const more = synopsis.locator('button');
    await more.focus();
    await page.keyboard.press('Enter');
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await expect(more).toContainText(/Ler menos|Read less/);
    const afterExpansion = await viewport.boundingBox();
    expect(afterExpansion?.width).toBeCloseTo(beforeExpansion?.width ?? 0, 1);
    expect(afterExpansion?.height).toBeCloseTo(beforeExpansion?.height ?? 0, 1);
    expect(
        await videoNode?.evaluate(
            (el) => el === document.querySelector('video')
        )
    ).toBe(true);
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    const videoBox = await player.locator('app-web-player-view').boundingBox();
    if (!videoBox) throw new Error('Synthetic player has no visible bounds');
    expect(videoBox.width / videoBox.height).toBeCloseTo(16 / 9, 1);
    expect(await list.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(
        true
    );
    await expect(dock.locator('[aria-current="true"]')).toHaveCount(1);
    const content = page.locator('.workspace-content');
    const pageScroll = await content.evaluate((el) => el.scrollTop);
    await list.evaluate((el) => {
        el.scrollTop = 120;
    });
    expect(await list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    expect(await content.evaluate((el) => el.scrollTop)).toBe(pageScroll);
    await expect(
        dock.locator('.episode-panel__duration').first()
    ).toContainText('2');
    await dock.locator('.season-tabs__pill').nth(1).click();
    await expect(dock).toContainText('Synthetic episode 2-1');
    await dock
        .locator('[data-test-id="fullscreen-episode-panel-episode"]')
        .first()
        .click();
    await expect(player.locator('.player-shell__title')).toContainText(
        'Synthetic episode 2-1'
    );
    await expect(dock).toBeVisible();
    await player.locator('[data-test-id="inline-episodes-collapse"]').click();
    await expect(dock).toHaveCount(0);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(dock).toBeVisible();
    await player.locator('app-web-player-view').hover();
    await player
        .getByRole('button', { name: /Enter fullscreen|Entrar.*tela/i })
        .click();
    await expect
        .poll(() => page.evaluate(() => !!document.fullscreenElement))
        .toBe(true);
    await page
        .locator('[data-test-id="fullscreen-channel-panel-hot-zone"]')
        .hover();
    const fullscreenPanel = page.locator(
        '[data-test-id="fullscreen-channel-panel"]'
    );
    await expect(fullscreenPanel).toHaveClass(/--open/);
    await expect(fullscreenPanel.locator('.episode-panel__list')).toBeVisible();
    const fullTitle = fullscreenPanel.locator('.episode-panel__title').first();
    expect(
        await fullTitle.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)
    ).toBe(true);

    await page.keyboard.press('Escape');
    await expect(fullscreenPanel).not.toHaveClass(/--open/);
    await player.locator('app-web-player-view').hover();
    await player
        .getByRole('button', { name: /Exit fullscreen|Sair.*tela/i })
        .click();
    await expect
        .poll(() => page.evaluate(() => !!document.fullscreenElement))
        .toBe(false);
    await page.setViewportSize({ width: 800, height: 900 });
    await expect
        .poll(async () => {
            const [video, panel] = await Promise.all([
                viewport.boundingBox(),
                dock.boundingBox(),
            ]);
            return !!video && !!panel && panel.y >= video.y + video.height - 1;
        })
        .toBe(true);
    await expect(detailEpisodes).toBeAttached();
});

test('duplicate detail list stays hidden after collapse and returns on close, narrow layout or disabled preference', async ({
    page,
}) => {
    await openSyntheticSeries(page);
    const details = page.locator('app-season-container');
    await expect(details).toBeVisible();
    const seriesUrl = page.url();
    await details.locator('.episode-item').first().click();
    const player = page.locator('app-portal-inline-player');
    const dock = player.locator('.player-shell__episode-dock');
    const collapse = player.locator(
        '[data-test-id="inline-episodes-collapse"]'
    );
    const reopen = player.locator('[data-test-id="inline-episodes-toggle"]');
    await expect(dock).toBeVisible();
    await expect(details).toBeHidden();
    expect(
        await collapse.evaluate(
            (el) => !!el.closest('.player-shell__episode-heading')
        )
    ).toBe(true);
    await expect(collapse.locator('mat-icon')).toHaveText('chevron_right');
    await collapse.hover();
    await expect(
        page.locator('.mat-mdc-tooltip-surface').filter({
            hasText: /^(Hide episode list|Ocultar lista de episódios)$/,
        })
    ).toBeVisible();
    await collapse.click();
    await expect(dock).toHaveCount(0);
    await expect(details).toBeHidden();
    await expect(reopen).toBeVisible();
    await expect(reopen.locator('mat-icon')).toHaveText('chevron_left');
    await reopen.hover();
    await expect(
        page
            .locator('.mat-mdc-tooltip-surface')
            .filter({ hasText: /^(Episode list|Lista de episódios)$/ })
    ).toBeVisible();
    await page.setViewportSize({ width: 800, height: 900 });
    await expect(details).toBeVisible();
    await reopen.click();
    await expect(dock).toBeVisible();
    await page.setViewportSize({ width: 1600, height: 1000 });
    await expect(details).toBeHidden();
    await player
        .getByRole('button', { name: /Close player|Fechar reprodutor/ })
        .click();
    await expect(player).toHaveCount(0);
    await expect(details).toBeVisible();
    await page.goto('/workspace/settings/playback');
    await setSwitch(
        page.locator(
            '[data-test-id="player-up-next-rail-toggle"] [role="switch"]'
        ),
        false
    );
    const save = page.getByRole('button', {
        name: /Save changes|Salvar altera/,
    });
    await save.click();
    await expect(save).toBeHidden();
    await page.goto(seriesUrl);
    await details.locator('.episode-item').first().click();
    await expect(player).toBeVisible();
    await expect(dock).toHaveCount(0);
    await expect(details).toBeVisible();
});
