import { expect, type Page } from '@playwright/test';
import {
    configureMockProviderBackend,
    interceptProviderTargetRegistration,
} from './provider-target-route';
export async function mockCatalog(page: Page) {
    await configureMockProviderBackend(page);
    await interceptProviderTargetRegistration(page);
    await page.route('https://api.themoviedb.org/**', (route) =>
        route.fulfill({
            contentType: 'application/json',
            body: '{"results":[]}',
        })
    );
    const movies = Array.from({ length: 20000 }, (_, index) => ({
        stream_id: 500 + index,
        name: `Synthetic movie ${index}`,
        category_id: index % 2 ? '2' : '1',
        stream_icon: '',
        container_extension: 'mp4',
        added: '1700000000',
        rating: '7',
    }));
    await page.route('http://localhost:3000/xtream**', (route) => {
        const action = new URL(route.request().url()).searchParams.get(
            'action'
        );
        const body = action?.endsWith('_categories')
            ? [
                  {
                      category_id: '1',
                      category_name: 'Filmes | Drama',
                      parent_id: 0,
                  },
                  {
                      category_id: '2',
                      category_name: 'Filmes | Action',
                      parent_id: 0,
                  },
              ]
            : action === 'get_vod_info'
              ? {
                    info: {
                        name: 'Synthetic movie 0',
                        plot: 'Synthetic test synopsis',
                        rating: '7',
                    },
                    movie_data: movies[0],
                }
              : action === 'get_vod_streams'
                ? movies
                : action === 'get_series'
                  ? [
                        {
                            series_id: 11,
                            name: 'Synthetic series',
                            cover: '',
                            category_id: '1',
                        },
                    ]
                  : action === 'get_live_streams'
                    ? [
                          {
                              stream_id: 12,
                              name: 'Synthetic channel',
                              stream_icon: '',
                              category_id: '1',
                          },
                      ]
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
                              port: '80',
                              server_protocol: 'http',
                          },
                      };
        return route.fulfill({
            headers: { 'access-control-allow-origin': 'http://localhost:4200' },
            contentType: 'application/json',
            body: JSON.stringify({ type: 'XTREAM_RESPONSE', payload: body }),
        });
    });
}

export async function addSource(page: Page, title: string) {
    await page
        .locator('.rail-links--labeled a[href="/workspace/sources"]')
        .click();
    await page.locator('[data-test-id="sources-page-add"]').click();
    const dialog = page.locator('mat-dialog-container');
    await dialog.getByRole('radio', { name: /Xtream/ }).click();
    await dialog.locator('#title').fill(title);
    await dialog.locator('#serverUrl').fill('https://provider.example.test');
    await dialog
        .locator('#username')
        .fill(title.endsWith('B') ? 'synthetic-b' : 'synthetic-a');
    await dialog.locator('#password').fill('synthetic');
    await dialog
        .getByRole('button', {
            name: /Adicionar lista de reprodu|Add playlist/,
        })
        .click();
    await expect(dialog).toHaveCount(0);
}
