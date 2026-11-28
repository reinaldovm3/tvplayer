import { Component, signal } from '@angular/core';
import { resolve } from 'node:path';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { OPEN_STALKER_ITEM_STATE_KEY } from '@iptvnator/portal/shared/util';
import { XtreamStore } from '@iptvnator/portal/xtream/data-access';
import { ParentalLockService } from '@iptvnator/services';
import type { GlobalSearchRouteComponent as GlobalSearchRouteInstance } from './global-search-route.component';
import { StalkerGlobalSearchService } from './stalker-global-search.service';
import type { StalkerGlobalSearchItem } from './stalker-global-search.types';

@Component({ selector: 'app-search-results', template: '', standalone: true })
class StubGlobalSearchResultsComponent {}
jest.unstable_mockModule(
    resolve('apps/web/src/app/xtream-search-results.lazy.ts'),
    () => ({ SearchResultsComponent: StubGlobalSearchResultsComponent })
);

describe('GlobalSearchRouteComponent', () => {
    let GlobalSearchRouteComponent: typeof import('./global-search-route.component').GlobalSearchRouteComponent;
    beforeAll(async () => {
        ({ GlobalSearchRouteComponent } =
            await import('./global-search-route.component'));
    });
    const globalUrl = '/workspace/search?q=Fixture%20comet';
    const filters = signal({ live: true, movie: false, series: true });
    const preview = {
        search: jest.fn(),
        canOpen: jest.fn(),
        groups: signal([]),
    };
    const navigate = jest.fn().mockResolvedValue(true);
    const source = {
        _id: 'portal-a',
        title: 'Fixture portal',
        portalUrl: 'https://portal.example.test/portal.php',
        macAddress: '00:1A:79:00:00:01',
    };
    let component: GlobalSearchRouteInstance;

    beforeEach(() => {
        jest.clearAllMocks();
        const queryParamMap = convertToParamMap({ q: 'Fixture comet' });
        TestBed.configureTestingModule({
            providers: [
                {
                    provide: ActivatedRoute,
                    useValue: {
                        queryParamMap: of(queryParamMap),
                        snapshot: { queryParamMap },
                    },
                },
                { provide: Router, useValue: { url: globalUrl, navigate } },
                {
                    provide: Store,
                    useValue: { selectSignal: () => signal([source]) },
                },
                { provide: XtreamStore, useValue: { searchFilters: filters } },
                {
                    provide: ParentalLockService,
                    useValue: { version: () => 7 },
                },
                { provide: StalkerGlobalSearchService, useValue: preview },
            ],
        });
        component = TestBed.runInInjectionContext(
            () => new GlobalSearchRouteComponent()
        );
    });

    it('issue 1 exposes the existing advanced source route without replacing global search', () => {
        expect(component.advancedSources()).toEqual([
            {
                id: source._id,
                name: source.title,
                path: ['/workspace', 'stalker', source._id, 'search'],
            },
        ]);
        expect(component.term()).toBe('Fixture comet');
        expect(navigate).not.toHaveBeenCalled();
    });

    it('issue 1 sanitizes URL-like source labels in advanced search links', () => {
        const previousTitle = source.title;
        source.title =
            'https://provider.example.test/portal.php?username=synthetic-user&password=synthetic-password';
        try {
            expect(component.advancedSources()[0].name).not.toContain(
                'synthetic-password'
            );
            expect(component.advancedSources()[0].name).not.toContain(
                'username='
            );
        } finally {
            source.title = previousTitle;
        }
    });

    it('searches Stalker automatically with the applied global query and filters', () => {
        TestBed.tick();
        expect(preview.search).toHaveBeenCalledTimes(1);
        expect(preview.search.mock.calls[0][0]()).toEqual({
            term: 'Fixture comet',
            movies: false,
            excludeHidden: false,
            series: true,
            sources: [source],
            lockVersion: 7,
        });
    });

    it.each(['vod', 'series'] as const)(
        'opens a series through its original %s catalog and keeps the global return URL',
        (origin) => {
            const result: StalkerGlobalSearchItem = {
                key: `portal-a:${origin}:42`,
                playlistId: 'portal-a',
                origin,
                id: '42',
                displayType: 'series',
                item: { movie_id: '42', category_id: '7', is_series: '1' },
            };
            preview.canOpen.mockReturnValue(false);
            component.openStalkerItem(result);
            expect(navigate).not.toHaveBeenCalled();

            preview.canOpen.mockReturnValue(true);
            component.openStalkerItem(result);
            expect(navigate).toHaveBeenCalledWith(
                ['/workspace', 'stalker', 'portal-a', origin, '7'],
                {
                    state: {
                        [OPEN_STALKER_ITEM_STATE_KEY]: {
                            ...result.item,
                            id: '42',
                        },
                        stalkerReturnTo: globalUrl,
                    },
                }
            );
        }
    );
});
