import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CatalogReaderService } from './catalog-reader.service';
import { RuntimeCapabilitiesService } from './runtime-capabilities.service';
import { ParentalLockService } from './parental-lock/parental-lock.service';
import type {
    CatalogPage,
    CatalogQuery,
} from '@iptvnator/shared/interfaces/catalog-index';

describe('optional catalog bridge parental boundary', () => {
    const query: CatalogQuery = { sourceIds: ['synthetic'], kind: 'movie' };
    const original = window.electron;
    afterEach(() => {
        window.electron = original;
    });
    function setup() {
        const blocked = signal(false),
            version = signal(0),
            bridge = jest
                .fn()
                .mockResolvedValue({ revision: 1, total: 0, items: [] });
        window.electron = {
            dbCatalogPage: bridge,
        } as unknown as typeof window.electron;
        TestBed.configureTestingModule({
            providers: [
                {
                    provide: RuntimeCapabilitiesService,
                    useValue: { supportsXtreamSqliteDataSource: true },
                },
                {
                    provide: ParentalLockService,
                    useValue: { withholdsEverything: blocked, version },
                },
            ],
        });
        return {
            blocked,
            version,
            bridge,
            reader: TestBed.inject(CatalogReaderService),
        };
    }
    it('withholds every count and option while lock storage/index reconciliation is untrustworthy', async () => {
        const s = setup();
        s.blocked.set(true);
        expect(await s.reader.read(query)).toEqual({
            revision: -1,
            total: 0,
            items: [],
        });
        expect(s.bridge).not.toHaveBeenCalled();
    });
    it('drops a read completed under another parental version', async () => {
        const s = setup();
        let complete!: (page: CatalogPage) => void;
        s.bridge.mockReturnValue(
            new Promise<CatalogPage>((resolve) => {
                complete = resolve;
            })
        );
        const request = s.reader.read(query);
        s.version.set(1);
        complete({ revision: 1, total: 1, items: [] });
        expect(await request).toEqual({ revision: -1, total: 0, items: [] });
    });
    it('requires the specific bridge method and preserves unsupported-runtime fallback', async () => {
        const s = setup();
        delete window.electron.dbCatalogPage;
        expect(s.reader.available).toBe(false);
        expect(await s.reader.read(query)).toBeNull();
    });
    it('shows one entry per work and keeps whatever the index cannot name', async () => {
        const s = setup();
        const items = [3, 1, 2, 9];
        s.bridge.mockResolvedValue({
            revision: 1,
            total: 3,
            items: [
                { source_id: 'synthetic', xtream_id: 3, work_id: 'w' },
                { source_id: 'synthetic', xtream_id: 1, work_id: 'w' },
                { source_id: 'synthetic', xtream_id: 2, work_id: 'v' },
            ],
        });
        const identify = (providerId: number) => ({
            sourceId: 'synthetic',
            providerId,
            kind: 'series' as const,
        });
        expect(await s.reader.uniqueByWork(items, identify)).toEqual([3, 2, 9]);
        expect(items).toEqual([3, 1, 2, 9]);
        s.bridge.mockResolvedValue(null);
        expect(await s.reader.uniqueByWork(items, identify)).toEqual(items);
        s.bridge.mockRejectedValue(new Error('synthetic'));
        expect(await s.reader.uniqueByWork(items, identify)).toEqual(items);
    });
    it('names the records of the targeted work and pages all its versions', async () => {
        const s = setup();
        const row = (xtream_id: number, work_id: string) => ({
            source_id: 'synthetic',
            xtream_id,
            work_id,
        });
        const identify = (providerId: number) => ({
            sourceId: 'synthetic',
            providerId,
            kind: 'movie' as const,
        });
        s.bridge.mockResolvedValue({
            revision: 1,
            total: 3,
            items: [row(1, 'w'), row(2, 'w'), row(3, 'v')],
        });
        expect(await s.reader.sameWork([2, 3, 9], [1], identify)).toEqual([2]);
        // A hidden or locked target names no work: nothing else matches.
        expect(await s.reader.sameWork([2, 3], [9], identify)).toEqual([]);

        s.bridge
            .mockResolvedValueOnce({
                revision: 1,
                total: 2,
                items: [row(1, 'w')],
            })
            .mockResolvedValueOnce({
                revision: 1,
                total: 2,
                items: [row(2, 'w')],
            });
        expect(
            (await s.reader.workVersions(identify(1), ['synthetic'])).map(
                (version) => version.xtream_id
            )
        ).toEqual([1, 2]);
    });
});
