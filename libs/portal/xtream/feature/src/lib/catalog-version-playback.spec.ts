import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { XtreamStore } from '@iptvnator/portal/xtream/data-access';
import { CatalogVersionsService } from './catalog-versions.service';
import { injectCatalogVersionPlayback } from './catalog-version-playback';
import { syntheticVersion } from './testing/catalog-version.fixture';
import type { CatalogWork } from '@iptvnator/shared/interfaces/catalog-index';

describe('explicit version playback handoff', () => {
    function setup() {
        const row = syntheticVersion(),
            id = signal(11),
            ready = signal(true),
            source = signal({ id: 'a' });
        const start = jest.fn().mockResolvedValue(true),
            loadPosition = jest.fn().mockResolvedValue(undefined);
        const versions = {
            pendingPlay: signal<CatalogWork | null>(null),
            choose: jest.fn().mockResolvedValue({ handled: true, row }),
            validate: jest.fn().mockResolvedValue(true),
            open: jest.fn().mockResolvedValue(true),
        };
        TestBed.configureTestingModule({
            providers: [
                { provide: XtreamStore, useValue: { currentPlaylist: source } },
                { provide: CatalogVersionsService, useValue: versions },
            ],
        });
        const intercept = TestBed.runInInjectionContext(() =>
            injectCatalogVersionPlayback({
                id,
                ready: computed(() => ready()),
                start,
                loadPosition,
            })
        );
        return {
            row,
            id,
            source,
            ready,
            start,
            loadPosition,
            versions,
            intercept,
        };
    }
    it('starts only the selected current provider version; cancel never starts playback', async () => {
        const s = setup();
        expect(await s.intercept()).toBe(true);
        expect(s.start).toHaveBeenCalledTimes(1);
        s.versions.choose.mockResolvedValue({ handled: true, row: undefined });
        await s.intercept();
        expect(s.start).toHaveBeenCalledTimes(1);
    });
    it('routes another version without sending its metadata into the old route player', async () => {
        const s = setup(),
            other = syntheticVersion(12);
        s.versions.choose.mockResolvedValue({ handled: true, row: other });
        await s.intercept();
        expect(s.versions.open).toHaveBeenCalledWith(other, 'movie', true);
        expect(s.start).not.toHaveBeenCalled();
    });
    it('does not start when the owner changes during selection', async () => {
        const s = setup();
        s.versions.choose.mockImplementation(async () => {
            s.source.set({ id: 'b' });
            return { handled: true, row: s.row };
        });
        await s.intercept();
        expect(s.start).not.toHaveBeenCalled();
    });
    it('loads the destination version own progress and validates before starting its route', async () => {
        const s = setup();
        s.versions.pendingPlay.set(s.row);
        TestBed.tick();
        await Promise.resolve();
        await Promise.resolve();
        await Promise.resolve();
        expect(s.loadPosition).toHaveBeenCalledWith('a', 11);
        expect(s.versions.validate).toHaveBeenCalledWith(s.row);
        expect(s.start).toHaveBeenCalledTimes(1);
        expect(s.versions.pendingPlay()).toBeNull();
    });
    it('rejects a destination version removed while details load', async () => {
        const s = setup();
        s.versions.validate.mockResolvedValue(false);
        s.versions.pendingPlay.set(s.row);
        TestBed.tick();
        await Promise.resolve();
        await Promise.resolve();
        await Promise.resolve();
        expect(s.start).not.toHaveBeenCalled();
    });
});
