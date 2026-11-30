import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { WorkspaceBackNavigationService } from '@iptvnator/portal/shared/data-access';
import {
    CatalogTitleMatchService,
    TmdbEnrichmentService,
} from '@iptvnator/services';
import { StalkerDiscoverRouteComponent } from './stalker-discover-route.component';

describe('Stalker general Discover', () => {
    it('loads through the existing TMDB service without a facet', async () => {
        const discoverTitles = jest.fn().mockResolvedValue([]);
        TestBed.configureTestingModule({
            providers: [
                provideRouter([]),
                {
                    provide: ActivatedRoute,
                    useValue: {
                        queryParams: of({}),
                        snapshot: { queryParams: {} },
                    },
                },
                {
                    provide: WorkspaceBackNavigationService,
                    useValue: { back: jest.fn() },
                },
                {
                    provide: TmdbEnrichmentService,
                    useValue: { discoverTitles },
                },
                {
                    provide: CatalogTitleMatchService,
                    useValue: { isAvailable: false, matchTitles: jest.fn() },
                },
            ],
        });
        const page = TestBed.runInInjectionContext(
            () => new StalkerDiscoverRouteComponent()
        );
        TestBed.tick();
        await Promise.resolve();
        expect(discoverTitles).toHaveBeenCalledWith('movie', {
            year: null,
            genreId: null,
            countryCode: null,
        });
        expect(page.items()).toEqual([]);
        expect(page.isLoading()).toBe(false);
    });
});
