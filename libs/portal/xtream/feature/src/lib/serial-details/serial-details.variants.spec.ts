import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { XtreamApiService } from '@iptvnator/portal/xtream/data-access';
import { of } from 'rxjs';
import { CatalogVersionsService } from '../catalog-versions.service';
import { SerialDetailsComponent } from './serial-details.component';
import {
    configureSerialDetailsTestBed,
    createSerialDetailsStubs,
    resetSerialDetailsStubs,
} from './serial-details.harness';

const row = (xtream_id: number, language: string) => ({
    id: xtream_id,
    xtream_id,
    source_id: 'xtream-1',
    work_id: 'work',
    title: 'Series One',
    evidence: { language, quality: 1080, dynamicRange: [] },
});

describe('SerialDetailsComponent grouped variants', () => {
    let fixture: ComponentFixture<SerialDetailsComponent>;
    const stubs = createSerialDetailsStubs();
    const open = jest.fn(() => ({ afterClosed: () => of({ id: 9001 }) }));

    beforeEach(async () => {
        resetSerialDetailsStubs(stubs);
        open.mockClear();
        await configureSerialDetailsTestBed(stubs);
        TestBed.overrideProvider(MatDialog, { useValue: { open } });
        TestBed.overrideProvider(XtreamApiService, {
            useValue: {
                getSeriesInfo: async () => ({
                    episodes: {
                        '1': [
                            {
                                id: '9001',
                                season: 1,
                                episode_num: 1,
                                title: 'A',
                            },
                        ],
                        '3': [
                            {
                                id: '9301',
                                season: 3,
                                episode_num: 1,
                                title: 'B',
                            },
                        ],
                    },
                }),
            },
        });
        TestBed.overrideComponent(SerialDetailsComponent, {
            add: {
                providers: [
                    {
                        provide: CatalogVersionsService,
                        useValue: {
                            reader: {
                                available: true,
                                read: async () => ({
                                    revision: 1,
                                    total: 2,
                                    items: [
                                        row(103, 'dubbed'),
                                        row(204, 'subtitled'),
                                    ],
                                }),
                            },
                            owner: () => [null, 0, false, false],
                        },
                    },
                ],
            },
        });
        stubs.isEmbeddedPlayer.mockReturnValue(true);
        fixture = TestBed.createComponent(SerialDetailsComponent);
    });

    afterEach(() => fixture?.destroy());

    const settle = async () => {
        for (let i = 0; i < 3; i++) {
            fixture.detectChanges();
            await new Promise((resolve) => setTimeout(resolve));
        }
    };

    it('merges the sibling and files its playback under the sibling', async () => {
        await settle();
        const component = fixture.componentInstance;
        const episodes = () => component.selectedItem()?.episodes ?? {};
        expect(Object.keys(episodes())).toEqual(['1', '2', '3']);
        expect(stubs.getSeriesPlaybackPositions).toHaveBeenCalledWith(
            'xtream-1',
            204
        );

        component.playEpisode(episodes()['1'][0]);
        await settle();

        expect(open).toHaveBeenCalledTimes(1);
        expect(component.inlinePlayback()?.contentInfo).toEqual(
            expect.objectContaining({
                contentXtreamId: 9001,
                seriesXtreamId: 204,
            })
        );
        // The picked version now represents the episode on screen.
        expect(episodes()['1'][0].id).toBe('9001');
    });

    it('plays a single-version episode directly under its owner', async () => {
        await settle();
        const component = fixture.componentInstance;

        component.playEpisode(
            component.selectedItem()?.episodes['3'][0] as never
        );
        await settle();

        expect(open).not.toHaveBeenCalled();
        expect(component.inlinePlayback()?.contentInfo?.seriesXtreamId).toBe(
            204
        );
    });
});
