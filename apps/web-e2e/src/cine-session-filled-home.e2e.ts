import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import {
    configureMockProviderBackend,
    interceptProviderTargetRegistration,
} from './provider-target-route';

test('filled synthetic Home keeps masthead and ambient control above the active hero', async ({
    page,
}) => {
    await configureMockProviderBackend(page);
    await interceptProviderTargetRegistration(page);
    const origin = 'http://localhost:4200';
    const art = `${origin}/cine-filled-art.svg`;
    await page.route('**/cine-filled-art.svg', (route) =>
        route.fulfill({
            contentType: 'image/svg+xml',
            body: '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="1200" height="800" fill="#3b242d"/><circle cx="850" cy="320" r="230" fill="#b84e53"/></svg>',
        })
    );
    await page.route('http://localhost:3000/xtream**', (route) => {
        const action = new URL(route.request().url()).searchParams.get(
            'action'
        );
        const movies = Array.from({ length: 8 }, (_, index) => ({
            stream_id: 500 + index,
            name: `Horizonte sintético ${index + 1}`,
            stream_icon: art,
            category_id: '1',
            added: String(Math.floor(Date.now() / 1000) - index),
            container_extension: 'mp4',
            rating: '7',
        }));
        const series = [
            {
                series_id: 601,
                name: 'Série sintética',
                cover: art,
                category_id: '1',
                last_modified: String(Math.floor(Date.now() / 1000)),
            },
        ];
        const body = action?.endsWith('_categories')
            ? [
                  {
                      category_id: '1',
                      category_name: 'Demonstração',
                      parent_id: 0,
                  },
              ]
            : action === 'get_vod_streams'
              ? movies
              : action === 'get_series'
                ? series
                : action === 'get_live_streams'
                  ? []
                  : action === 'get_vod_info'
                    ? {
                          info: {
                              name: 'Horizonte sintético 1',
                              movie_image: art,
                              backdrop_path: [art],
                              plot: 'Sinopse de demonstração.',
                              genre: 'Drama',
                          },
                          movie_data: movies[0],
                      }
                    : {
                          user_info: {
                              auth: 1,
                              status: 'Active',
                              username: 'synthetic-user',
                              password: 'synthetic-password',
                              allowed_output_formats: ['mp4'],
                          },
                          server_info: {
                              url: 'provider.example.test',
                              port: '80',
                              server_protocol: 'http',
                          },
                      };
        return route.fulfill({
            headers: { 'access-control-allow-origin': origin },
            contentType: 'application/json',
            body: JSON.stringify({ type: 'XTREAM_RESPONSE', payload: body }),
        });
    });
    await page.goto('/workspace/dashboard');
    await page.locator('app-empty-state app-state-view button').first().click();
    const dialog = page.locator('mat-dialog-container');
    await dialog.getByRole('radio', { name: /Xtream/ }).click();
    await dialog.locator('#title').fill('Catálogo sintético');
    await dialog.locator('#serverUrl').fill('https://provider.example.test');
    await dialog.locator('#username').fill('synthetic-user');
    await dialog.locator('#password').fill('synthetic-password');
    await dialog
        .getByRole('button', {
            name: 'Adicionar lista de reprodução',
            exact: true,
        })
        .click();
    await expect(dialog).toHaveCount(0);
    const movie = page.locator('app-grid-list mat-card').first();
    await expect(movie).toBeVisible();
    await movie.click();
    const favorite = page.locator('[data-testid=vod-favorite-toggle]');
    await expect(favorite).toBeVisible();
    await favorite.click();
    await expect(favorite).toHaveAttribute('aria-pressed', 'true');
    await page
        .locator('.rail-links--labeled a[href="/workspace/dashboard"]')
        .click();
    const hero = page.locator('[data-test-id=dashboard-hero]');
    await expect(hero).toBeVisible();
    await expect(hero.locator('.hero__title').first()).toContainText(
        'sintético'
    );
    await expect(hero.locator('.hero__title').first()).toHaveCSS(
        'font-weight',
        '800'
    );
    const header = page.locator('lib-cine-home-header');
    const toggle = page.locator('[data-test-id=cine-ambient-toggle]');
    await expect(toggle).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(
        await page.evaluate(() =>
            Array.from(document.fonts).some(
                (face) =>
                    face.family.includes('Figtree') &&
                    face.weight === '800' &&
                    face.status === 'loaded'
            )
        )
    ).toBe(true);
    await expect(hero.locator('.hero__title').first()).not.toHaveCSS(
        'font-family',
        /Big Shoulders/
    );
    const homeLink = page.locator(
        '.rail-links--labeled a[href="/workspace/dashboard"]'
    );
    await expect(homeLink).toHaveCSS('background-color', 'rgb(50, 35, 36)');
    await expect(homeLink).toHaveCSS('color', 'rgb(238, 157, 156)');
    await expect(homeLink).toHaveCSS('box-shadow', 'none');
    await expect(page.locator('.rail-shortcut__label')).toHaveText(
        'Configurações'
    );
    await expect(
        page.locator(
            '.rail-links--labeled a[href="/workspace/global-favorites"]'
        )
    ).toHaveText('Favoritos');
    await expect(
        page.locator('.rail-links--labeled a[href="/workspace/global-recent"]')
    ).toHaveText('Histórico');
    // Geometric separation, rather than a z-index workaround over the artwork.
    const positions = await page.evaluate(() => {
        const headerElement = document.querySelector('lib-cine-home-header');
        const heroElement = document.querySelector(
            '[data-test-id=dashboard-hero]'
        );
        if (!headerElement || !heroElement)
            throw new Error('Expected a filled Home and its masthead');
        const header = headerElement.getBoundingClientRect();
        const hero = heroElement.getBoundingClientRect();
        return { headerBottom: header.bottom, heroTop: hero.top };
    });
    expect(positions.heroTop).toBeGreaterThanOrEqual(positions.headerBottom);
    console.log('Filled Home geometry:', JSON.stringify(positions));
    await expect(header.getByRole('heading', { level: 1 })).toBeVisible();
    const captures = join(process.cwd(), 'tmp/cine-02c-screenshots');
    await mkdir(captures, { recursive: true });
    await page.mouse.move(1200, 700);
    await page.screenshot({
        path: join(captures, 'home-filled-desktop.png'),
        animations: 'disabled',
    });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await page.setViewportSize({ width: 900, height: 720 });
    await expect(hero).toBeVisible();
    await expect(page.locator('.cine-brand__wordmark')).toBeHidden();
    await expect(header.getByRole('heading', { level: 1 })).toBeVisible();
    await page.screenshot({
        path: join(captures, 'home-filled-compact.png'),
        animations: 'disabled',
    });
    for (const width of [900, 390]) {
        await page.setViewportSize({ width, height: 844 });
        await expect(header.getByRole('heading', { level: 1 })).toBeVisible();
        const clear = await page.evaluate(() => {
            const title = document.querySelector('lib-cine-home-header h1');
            const headerElement = document.querySelector(
                'lib-cine-home-header'
            );
            const heroElement = document.querySelector(
                '[data-test-id=dashboard-hero]'
            );
            if (!title || !headerElement || !heroElement)
                throw new Error('Expected the responsive filled Home');
            const h = headerElement.getBoundingClientRect();
            const hero = heroElement.getBoundingClientRect();
            const t = title.getBoundingClientRect();
            return (
                hero.top >= h.bottom &&
                title.contains(
                    document.elementFromPoint(
                        t.left + t.width / 2,
                        t.top + t.height / 2
                    )
                )
            );
        });
        expect(clear).toBe(true);
    }
    await expect(
        page.locator('.rail-footer a[routerlink="/workspace/settings"]')
    ).toBeVisible();
    await page.screenshot({
        path: join(captures, 'home-filled-phone.png'),
        animations: 'disabled',
    });
});
