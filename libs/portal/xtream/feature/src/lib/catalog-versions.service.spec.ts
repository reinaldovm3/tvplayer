import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { of, Subject } from 'rxjs';
import { CatalogReaderService, ParentalLockService } from '@iptvnator/services';
import { XtreamStore } from '@iptvnator/portal/xtream/data-access';
import { type CatalogWork } from '@iptvnator/shared/interfaces/catalog-index';
import { CatalogVersionsService } from './catalog-versions.service';
import { syntheticVersion } from './testing/catalog-version.fixture';

describe('catalog version selection', () => {
    let service: CatalogVersionsService;
    let source: ReturnType<typeof signal<{ id: string }>>;
    let version: ReturnType<typeof signal<number>>;
    const row = syntheticVersion();
    const page = (items = [row], total = items.length) => ({
        revision: 1,
        total,
        items,
    });
    let reader: {
        available: boolean;
        canAdjust: boolean;
        read: jest.Mock;
        adjust: jest.Mock;
    };
    let dialog: { open: jest.Mock };
    let router: { navigate: jest.Mock };
    beforeEach(() => {
        source = signal({ id: 'a' });
        version = signal(0);
        reader = {
            available: true,
            canAdjust: true,
            read: jest.fn().mockResolvedValue(page()),
            adjust: jest.fn().mockResolvedValue(undefined),
        };
        dialog = {
            open: jest.fn().mockReturnValue({
                afterClosed: () => of(row),
                close: jest.fn(),
            }),
        };
        router = { navigate: jest.fn().mockResolvedValue(true) };
        TestBed.configureTestingModule({
            providers: [
                CatalogVersionsService,
                { provide: CatalogReaderService, useValue: reader },
                { provide: MatDialog, useValue: dialog },
                { provide: Router, useValue: router },
                {
                    provide: ParentalLockService,
                    useValue: { version, active: signal(false) },
                },
                {
                    provide: XtreamStore,
                    useValue: {
                        currentPlaylist: source,
                        vodCategories: signal([]),
                        serialCategories: signal([]),
                    },
                },
            ],
        });
        service = TestBed.inject(CatalogVersionsService);
    });
    it('returns a single available original identity directly, revalidated, without navigation or dialog', async () => {
        expect(await service.choose('movie', 11)).toEqual({
            handled: true,
            row,
        });
        expect(reader.read).toHaveBeenLastCalledWith(
            expect.objectContaining({ versionId: 11, sourceIds: ['a'] })
        );
        expect(dialog.open).not.toHaveBeenCalled();
        expect(router.navigate).not.toHaveBeenCalled();
    });
    it('opens for multiple versions; cancellation never returns a playable selection', async () => {
        reader.read.mockResolvedValueOnce(page([row], 2));
        dialog.open.mockReturnValue({
            afterClosed: () => of(undefined),
            close: jest.fn(),
        });
        expect(await service.choose('movie', 11)).toEqual({ handled: true });
        expect(reader.read).toHaveBeenCalledTimes(1);
    });
    it('rechecks selected availability and rejects removed or newly blocked rows', async () => {
        reader.read
            .mockResolvedValueOnce(page([row], 2))
            .mockResolvedValueOnce(page([], 0));
        expect(await service.choose('movie', 11)).toEqual({ handled: true });
    });
    it('retires a dialog when its source or parental session changes', async () => {
        const closed = new Subject<CatalogWork | undefined>();
        const close = jest.fn(() => closed.next(undefined));
        reader.read.mockResolvedValueOnce(page([row], 2));
        dialog.open.mockReturnValue({ afterClosed: () => closed, close });
        const result = service.choose('series', 11);
        await Promise.resolve();
        TestBed.tick();
        version.set(1);
        TestBed.tick();
        expect(await result).toEqual({ handled: true });
        expect(close).toHaveBeenCalled();
    });
    it('falls back only when the bridge or initial index is unavailable; read errors fail closed', async () => {
        reader.available = false;
        expect(await service.choose('movie', 11)).toEqual({ handled: false });
        reader.available = true;
        reader.read.mockResolvedValueOnce(null);
        expect(await service.choose('movie', 11)).toEqual({ handled: false });
        reader.read.mockRejectedValueOnce(new Error('synthetic failure'));
        expect(await service.choose('movie', 11)).toEqual({ handled: true });
    });
    it('keeps series navigation and movie playback tickets on original source/category/provider IDs', async () => {
        await service.open(row, 'series');
        expect(router.navigate).toHaveBeenCalledWith([
            '/workspace/xtreams',
            'a',
            'series',
            1,
            11,
        ]);
        expect(service.pendingPlay()).toBeNull();
        await service.open(row, 'movie', true);
        expect(router.navigate).toHaveBeenLastCalledWith([
            '/workspace/xtreams',
            'a',
            'vod',
            1,
            11,
        ]);
        expect(service.pendingPlay()).toEqual(row);
        expect(service.card(row)['catalog_title']).toBe('Synthetic Journey');
    });
    it('retires correction callbacks and closes their dialog when the owner changes', async () => {
        const closed = new Subject<void>();
        const close = jest.fn(() => closed.next());
        dialog.open.mockReturnValue({ afterClosed: () => closed, close });
        const result = service.manage('movie');
        const data = dialog.open.mock.calls[0][1].data;
        await data.adjust('separate', page(), [row]);
        expect(reader.adjust).toHaveBeenCalledWith(
            expect.objectContaining({
                sourceId: 'a',
                kind: 'movie',
                revision: 1,
                versions: [{ providerId: row.xtream_id, workId: row.work_id }],
            })
        );
        TestBed.tick();
        source.set({ id: 'other' });
        TestBed.tick();
        await result;
        expect(close).toHaveBeenCalled();
        expect(await data.read('', 0)).toBeNull();
        await expect(data.adjust('reset', page(), [row])).rejects.toThrow();
    });
});
