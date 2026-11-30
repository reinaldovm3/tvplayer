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
    it('requires the adjustment capability and refuses mutations while permissions are withheld', async () => {
        const s = setup();
        const request = {
            sourceId: 'synthetic',
            kind: 'movie' as const,
            action: 'reset' as const,
            revision: 1,
            versions: [{ providerId: 1, workId: 'synthetic' }],
        };
        expect(s.reader.canAdjust).toBe(false);
        await expect(s.reader.adjust(request)).rejects.toThrow();
        const adjust = jest.fn().mockResolvedValue(undefined);
        window.electron.dbCatalogAdjust = adjust;
        expect(s.reader.canAdjust).toBe(true);
        s.blocked.set(true);
        await expect(s.reader.adjust(request)).rejects.toThrow();
        expect(adjust).not.toHaveBeenCalled();
        s.blocked.set(false);
        await s.reader.adjust(request);
        expect(adjust).toHaveBeenCalledWith(request);
    });
});
