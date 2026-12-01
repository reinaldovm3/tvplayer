import {
    DestroyRef,
    effect,
    inject,
    type Signal,
    untracked,
} from '@angular/core';
import type {
    PortalPlaybackPositions,
    SeriesResumeTarget,
} from '@iptvnator/portal/shared/util';
import type { PlaybackPositionRuntimeBridgeService } from '@iptvnator/services';
import { observeActivityChanges } from '@iptvnator/services/activity-changes';
import type {
    PlaybackPositionData,
    XtreamSerieEpisode,
} from '@iptvnator/shared/interfaces';
import type { SerialDetailsPlaybackPositionState } from './serial-details-playback-position-state';
import type { XtreamSerieDetailsView } from './serial-details-playback.service';

export interface SerialPlaybackEventHost {
    readonly resumeTarget: Signal<SeriesResumeTarget | null>;
    readonly positionBridge: PlaybackPositionRuntimeBridgeService;
    readonly state: SerialDetailsPlaybackPositionState;
    readonly selectedItem: () => XtreamSerieDetailsView | null;
    readonly playlistId: () => string;
    /** Series IDs of the merged variants besides the one on screen. */
    readonly siblingIds: () => number[];
    readonly reload: (playlistId: string, seriesId: number) => void;
    readonly play: (episode: XtreamSerieEpisode) => void;
}

/** The saved progress of the series on screen and of its merged variants. */
export async function loadVariantPositions(
    positions: Pick<PortalPlaybackPositions, 'getSeriesPlaybackPositions'>,
    playlistId: string,
    seriesIds: number[]
): Promise<PlaybackPositionData[]> {
    const lists = await Promise.all(
        seriesIds.map((id) =>
            positions.getSeriesPlaybackPositions(playlistId, id)
        )
    );
    return ([] as PlaybackPositionData[]).concat(...lists);
}

/**
 * What reaches the series page from outside: synced activity, streamed
 * positions, late-arriving variants and a dashboard resume handoff. Call from
 * an injection context.
 */
export function watchSerialPlaybackEvents(host: SerialPlaybackEventHost): void {
    const destroyRef = inject(DestroyRef);
    const reload = () => {
        const id = host.playlistId();
        const seriesId = Number(host.selectedItem()?.series_id);
        if (id && seriesId) host.reload(id, seriesId);
    };
    destroyRef.onDestroy(observeActivityChanges(reload));

    effect(() => {
        const target = host.resumeTarget();
        const selectedItem = host.selectedItem();
        const playlistId = host.playlistId();
        if (!target || !selectedItem || !playlistId) return;
        const episode = host.state.takeResumeEpisode({
            playlistId,
            selectedItem,
            target,
        });
        if (episode) untracked(() => host.play(episode));
    });

    const unsubscribe = host.positionBridge.onPlaybackPositionUpdate(
        (data: PlaybackPositionData) => {
            const seriesIds = [
                Number(host.selectedItem()?.series_id ?? 0),
                ...host.siblingIds(),
            ];
            if (
                data.contentType === 'episode' &&
                data.playlistId === host.playlistId() &&
                seriesIds.includes(Number(data.seriesXtreamId))
            )
                host.state.update(data);
        }
    );
    destroyRef.onDestroy(() => unsubscribe?.());

    // Variants arrive after the page: reload with their saved progress.
    effect(() => {
        if (host.siblingIds().length) untracked(reload);
    });
}
