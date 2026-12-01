import { inject, Injectable, Injector } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';
import { CatalogVersionsDialogComponent } from '@iptvnator/portal/shared/ui';
import { isPortalPlaybackWatched } from '@iptvnator/portal/shared/util';
import type {
    PlaybackPositionData,
    XtreamSerieEpisode,
} from '@iptvnator/shared/interfaces';
import {
    type CatalogEpisodeOption,
    catalogResumeCompatible,
    type CatalogWork,
    matchCatalogEpisodeVersion,
} from '@iptvnator/shared/interfaces/catalog-index';
import { ConfirmDialogComponent } from '@iptvnator/ui/components';
import { SerialDetailsVariantsService } from './serial-details-variants.service';

export type EpisodeVersions = CatalogEpisodeOption<XtreamSerieEpisode>[];

export interface EpisodeChoiceRequest {
    versions: EpisodeVersions;
    /** Series of the version playing, for next/previous within a session. */
    playingSeriesId?: number;
    fromStart: boolean;
    positions: ReadonlyMap<number, PlaybackPositionData>;
    /** False once the page, source or permissions moved on. */
    stillCurrent: () => boolean;
}

export interface EpisodeChoice {
    episode: XtreamSerieEpisode;
    /** Set only after the viewer confirmed another version's position. */
    startTime?: number;
    fromStart: boolean;
}

const durationOf = (
    episode: XtreamSerieEpisode,
    position?: PlaybackPositionData
) =>
    (Array.isArray(episode.info)
        ? undefined
        : Number(episode.info?.duration_secs) || undefined) ??
    position?.durationSeconds;

/** Which version of an episode to play, and whether to borrow a position. */
@Injectable()
export class SerialDetailsEpisodeChoiceService {
    private readonly variants = inject(SerialDetailsVariantsService);
    private readonly injector = inject(Injector);

    async choose(request: EpisodeChoiceRequest): Promise<EpisodeChoice | null> {
        let option =
            request.playingSeriesId === undefined
                ? null
                : matchCatalogEpisodeVersion(
                      request.versions,
                      request.playingSeriesId,
                      (id) => this.variants.rowOf(id)?.evidence
                  );
        if (!option) {
            // A dialog outside the fullscreen element would stay invisible.
            if (document.fullscreenElement)
                await document.exitFullscreen().catch(() => undefined);
            option = await this.ask(request.versions);
        }
        if (!option || !request.stillCurrent()) return null;
        const choice: EpisodeChoice = {
            episode: option.episode,
            fromStart: request.fromStart,
        };
        const borrowed = request.fromStart
            ? null
            : this.borrowable(option.episode, request);
        // Sequential playback never interrupts with another version's offset.
        if (!borrowed || request.playingSeriesId !== undefined) return choice;
        const answer = await this.confirmResume(borrowed);
        if (answer === undefined || !request.stillCurrent()) return null;
        return answer === true ? { ...choice, startTime: borrowed } : choice;
    }

    /** Another version's unfinished offset, when its cut matches by duration. */
    private borrowable(
        target: XtreamSerieEpisode,
        request: EpisodeChoiceRequest
    ): number | null {
        if (request.positions.has(Number(target.id))) return null;
        const candidates: PlaybackPositionData[] = [];
        for (const { episode } of request.versions) {
            const position = request.positions.get(Number(episode.id));
            if (
                position &&
                position.positionSeconds > 0 &&
                !isPortalPlaybackWatched(position) &&
                catalogResumeCompatible(
                    durationOf(episode, position),
                    durationOf(target)
                )
            )
                candidates.push(position);
        }
        candidates.sort((a, b) =>
            String(b.updatedAt ?? '').localeCompare(String(a.updatedAt ?? ''))
        );
        return candidates[0]?.positionSeconds ?? null;
    }

    private async ask(versions: EpisodeVersions) {
        const items: CatalogWork[] = [];
        for (const { seriesId, episode } of versions) {
            const row = this.variants.rowOf(seriesId);
            if (row) items.push({ ...row, id: Number(episode.id) });
        }
        items.sort(
            (a, b) => (b.evidence.quality ?? 0) - (a.evidence.quality ?? 0)
        );
        if (!items.length) return null;
        const ref = this.injector
            .get(MatDialog)
            .open(CatalogVersionsDialogComponent, {
                width: '620px',
                maxWidth: 'calc(100vw - 24px)',
                maxHeight: '90dvh',
                autoFocus: 'first-tabbable',
                restoreFocus: true,
                data: {
                    initial: { revision: 0, total: items.length, items },
                    read: async () => null,
                },
            });
        const row: CatalogWork | undefined = await firstValueFrom(
            ref.afterClosed()
        );
        return (
            versions.find((item) => Number(item.episode.id) === row?.id) ?? null
        );
    }

    /** True: resume there. '': start over. Undefined: dismissed, play nothing. */
    private confirmResume(seconds: number): Promise<boolean | '' | undefined> {
        const translate = this.injector.get(TranslateService);
        const time = new Date(seconds * 1000).toISOString().slice(11, 19);
        const ref = this.injector.get(MatDialog).open(ConfirmDialogComponent, {
            width: '440px',
            maxWidth: 'calc(100vw - 24px)',
            data: {
                title: translate.instant('CATALOG_VERSIONS.resume_title'),
                subtitle: time,
                message: translate.instant('CATALOG_VERSIONS.resume_message', {
                    time,
                }),
                confirmLabel: translate.instant(
                    'CATALOG_VERSIONS.resume_confirm'
                ),
                cancelLabel: translate.instant(
                    'CATALOG_VERSIONS.resume_restart'
                ),
                onConfirm: () => undefined,
            },
        });
        return firstValueFrom(ref.afterClosed());
    }
}
