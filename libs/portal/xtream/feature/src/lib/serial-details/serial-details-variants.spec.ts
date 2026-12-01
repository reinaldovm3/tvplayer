import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import {
    XtreamApiService,
    XtreamStore,
} from '@iptvnator/portal/xtream/data-access';
import type {
    PlaybackPositionData,
    XtreamSerieEpisode,
} from '@iptvnator/shared/interfaces';
import { of } from 'rxjs';
import { CatalogVersionsService } from '../catalog-versions.service';
import { SerialDetailsEpisodeChoiceService } from './serial-details-episode-choice.service';
import { SerialDetailsVariantsService } from './serial-details-variants.service';
import { SerialDetailsWatchToggles } from './serial-details-watch-toggles';

const episode = (id: number, duration = 2600) =>
    ({
        id: String(id),
        season: 1,
        episode_num: 1,
        title: 'Synthetic',
        info: { duration_secs: duration },
    }) as unknown as XtreamSerieEpisode;
const row = (xtream_id: number, language: string) => ({
    id: xtream_id,
    xtream_id,
    source_id: 'synthetic',
    work_id: 'work',
    title: 'Synthetic Series',
    evidence: { language, quality: 1080, dynamicRange: [] },
});
const stopped = (id: number): PlaybackPositionData => ({
    contentXtreamId: id,
    contentType: 'episode',
    positionSeconds: 600,
    durationSeconds: 2600,
    updatedAt: '2026-01-02T00:00:00Z',
});

describe('series variants of one grouped work', () => {
    async function setup(answers: unknown[] = []) {
        const read = jest.fn().mockResolvedValue({
            revision: 1,
            total: 2,
            items: [row(1, 'dubbed'), row(2, 'subtitled')],
        });
        const getSeriesInfo = jest
            .fn()
            .mockResolvedValue({ episodes: { '1': [episode(21, 2602)] } });
        const open = jest.fn(() => ({
            afterClosed: () => of(answers.shift()),
        }));
        TestBed.configureTestingModule({
            providers: [
                SerialDetailsVariantsService,
                SerialDetailsEpisodeChoiceService,
                {
                    provide: CatalogVersionsService,
                    useValue: {
                        reader: { available: true, read },
                        owner: signal([null, 0, false, false]),
                    },
                },
                {
                    provide: XtreamStore,
                    useValue: { currentPlaylist: signal({ id: 'synthetic' }) },
                },
                { provide: XtreamApiService, useValue: { getSeriesInfo } },
                { provide: MatDialog, useValue: { open } },
                {
                    provide: TranslateService,
                    useValue: { instant: (key: string) => key },
                },
            ],
        });
        const variants = TestBed.inject(SerialDetailsVariantsService);
        variants.watch(() => 1);
        TestBed.tick();
        await new Promise((resolve) => setTimeout(resolve));
        const item = {
            series_id: 1,
            episodes: { '1': [episode(11)] },
        } as never;
        const unified = variants.merge(item, () => 0);
        return {
            variants,
            unified,
            item,
            read,
            getSeriesInfo,
            open,
            choice: TestBed.inject(SerialDetailsEpisodeChoiceService),
        };
    }
    const request = (
        versions: { seriesId: number; episode: XtreamSerieEpisode }[],
        positions: PlaybackPositionData[] = [],
        playingSeriesId?: number
    ) => ({
        versions,
        playingSeriesId,
        fromStart: false,
        positions: new Map(positions.map((p) => [p.contentXtreamId, p])),
        stillCurrent: () => true,
    });

    it('reads only the active source and merges its sibling episodes', async () => {
        const s = await setup();
        expect(s.read).toHaveBeenCalledWith(
            expect.objectContaining({ sourceIds: ['synthetic'] })
        );
        expect(s.getSeriesInfo).toHaveBeenCalledTimes(1);
        expect(s.variants.siblingIds()).toEqual([2]);
        expect(s.unified?.options.get(11)).toHaveLength(2);
        s.variants.pick(21);
        expect(s.variants.merge(s.item, () => 0)?.episodes['1'][0].id).toBe(
            '21'
        );
    });

    it('asks on a manual choice and plays nothing when dismissed', async () => {
        const s = await setup([undefined]);
        const versions = s.unified?.options.get(11) ?? [];
        expect(await s.choice.choose(request(versions))).toBeNull();
        expect(s.open).toHaveBeenCalledTimes(1);
    });

    it('keeps equivalent traits, and asks rather than switching them', async () => {
        const s = await setup([{ id: 21 }]);
        const versions = s.unified?.options.get(11) ?? [];
        const kept = await s.choice.choose(request(versions, [], 2));
        expect(kept?.episode.id).toBe('21');
        expect(s.open).not.toHaveBeenCalled();
        await s.choice.choose(
            request(
                versions.filter((v) => v.seriesId === 2),
                [],
                1
            )
        );
        expect(s.open).toHaveBeenCalledTimes(1);
    });

    it.each([
        [true, 600],
        ['', undefined],
    ])('borrows a position only on confirmation (%s)', async (answer, time) => {
        const s = await setup([{ id: 21 }, answer]);
        const result = await s.choice.choose(
            request(s.unified?.options.get(11) ?? [], [stopped(11)])
        );
        expect(s.open).toHaveBeenCalledTimes(2);
        expect(result?.startTime).toBe(time);
    });

    it('never offers the position of a different cut', async () => {
        const s = await setup([{ id: 21 }]);
        const [first, second] = s.unified?.options.get(11) ?? [];
        await s.choice.choose(
            request(
                [first, { ...second, episode: episode(21, 3100) }],
                [stopped(11)]
            )
        );
        expect(s.open).toHaveBeenCalledTimes(1);
    });

    it('files a watched toggle under the version that owns the episode', async () => {
        const savePlaybackPosition = jest.fn().mockResolvedValue(undefined);
        const toggles = new SerialDetailsWatchToggles({
            playbackPositions: {
                savePlaybackPosition,
                clearPlaybackPosition: jest.fn(),
            },
            seasonWatch: { handle: jest.fn() },
            state: { update: jest.fn() } as never,
            ownerSeriesId: () => 2,
            playlistId: () => 'synthetic',
            seriesXtreamId: () => 1,
            reloadStorePositions: jest.fn(),
        });
        await toggles.toggleEpisode({
            contentXtreamId: 21,
            nextPosition: { ...stopped(21), seriesXtreamId: 1 },
        } as never);
        expect(savePlaybackPosition).toHaveBeenCalledWith(
            'synthetic',
            expect.objectContaining({ seriesXtreamId: 2 })
        );
    });
});
