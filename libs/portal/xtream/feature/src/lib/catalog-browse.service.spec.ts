import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { XtreamStore } from '@iptvnator/portal/xtream/data-access';
import { CatalogVersionsService } from './catalog-versions.service';
import { CatalogBrowseService } from './catalog-browse.service';
import { syntheticVersion } from './testing/catalog-version.fixture';

describe('catalog paging session', () => {
    function setup() {
        const row = syntheticVersion(),
            source = signal({ id: 'a' }),
            query = signal(''),
            watch = signal(null);
        const read = jest
            .fn()
            .mockResolvedValue({ revision: 1, total: 2, items: [row] });
        const owner = signal({});
        TestBed.configureTestingModule({
            providers: [
                CatalogBrowseService,
                {
                    provide: XtreamStore,
                    useValue: {
                        currentPlaylist: source,
                        selectedContentType: signal('vod'),
                        watchStateFilter: watch,
                        selectedCategoryId: signal(null),
                        categorySearchTerm: query,
                        contentSortMode: signal('date-desc'),
                        minRating: signal(null),
                    },
                },
                {
                    provide: CatalogVersionsService,
                    useValue: {
                        reader: { available: true, read },
                        owner,
                        card: (value: unknown) => value,
                    },
                },
            ],
        });
        const service = TestBed.inject(CatalogBrowseService);
        return { row, source, query, watch, read, owner, service };
    }
    const settle = async () => {
        TestBed.tick();
        await Promise.resolve();
        TestBed.tick();
    };
    it('uses bounded grouped pages and coherent totals instead of renderer deduplication', async () => {
        const s = setup();
        await settle();
        expect(s.service.active()).toBe(true);
        expect(s.service.page()?.total).toBe(2);
        expect(s.read).toHaveBeenCalledWith(
            expect.objectContaining({ sourceIds: ['a'], limit: 48 })
        );
        s.read.mockResolvedValue({
            revision: 1,
            total: 2,
            items: [syntheticVersion(12)],
        });
        s.service.loadMore();
        await settle();
        expect(s.read).toHaveBeenLastCalledWith(
            expect.objectContaining({ offset: 1 })
        );
        expect(s.service.items()).toHaveLength(2);
        expect(s.service.hasMore()).toBe(false);
    });
    it('withholds previous source pages immediately and preserves local search semantics through fallback', async () => {
        const s = setup();
        await settle();
        s.source.set({ id: 'b' });
        expect(s.service.active()).toBe(false);
        await settle();
        expect(s.read).toHaveBeenLastCalledWith(
            expect.objectContaining({ sourceIds: ['b'] })
        );
        s.query.set('Synthetic');
        expect(s.service.active()).toBe(false);
        await settle();
        expect(s.service.loading()).toBe(false);
    });
    it('returns to legacy on an incomplete index and retires stale responses', async () => {
        const s = setup();
        s.read.mockResolvedValue(null);
        await settle();
        expect(s.service.active()).toBe(false);
        s.owner.set({});
        s.read.mockResolvedValue({ revision: 2, total: 1, items: [s.row] });
        await settle();
        expect(s.service.active()).toBe(true);
        TestBed.resetTestingModule();
    });
    it('restores the previously rendered window in bounded pages before restoring detail-return scroll', async () => {
        const s = setup();
        await settle();
        const other = syntheticVersion(12);
        s.read.mockResolvedValue({ revision: 1, total: 2, items: [other] });
        s.service.loadMore();
        await settle();
        s.service.saveWindow();
        s.read
            .mockResolvedValueOnce({ revision: 1, total: 2, items: [s.row] })
            .mockResolvedValueOnce({ revision: 1, total: 2, items: [other] });
        s.service.refresh();
        TestBed.tick();
        await Promise.resolve();
        await Promise.resolve();
        TestBed.tick();
        expect(s.service.items()).toHaveLength(2);
        expect(s.service.loading()).toBe(false);
    });
});
