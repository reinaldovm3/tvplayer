import {
    computed,
    effect,
    inject,
    Injectable,
    Injector,
    signal,
    untracked,
} from '@angular/core';
import {
    XtreamApiService,
    XtreamStore,
} from '@iptvnator/portal/xtream/data-access';
import type {
    XtreamSerieDetails,
    XtreamSerieEpisode,
} from '@iptvnator/shared/interfaces';
import {
    type CatalogWork,
    unifyCatalogEpisodes,
} from '@iptvnator/shared/interfaces/catalog-index';
import { CatalogVersionsService } from '../catalog-versions.service';

/** Bounds the extra `get_series_info` requests of one opened work. */
const MAX_SIBLING_SERIES = 7;

export interface SerialVariant {
    seriesId: number;
    row: CatalogWork;
    episodes: Record<string, XtreamSerieEpisode[]>;
}

interface LoadedVariants {
    key: string;
    primary: CatalogWork;
    siblings: SerialVariant[];
}

/**
 * The other versions of the series on screen, from the ACTIVE source only,
 * and their episodes merged into the page's list. Without an index, a bridge
 * or a reliable identity the page keeps its single-version list; every
 * variant stays reachable through the series version picker.
 */
@Injectable()
export class SerialDetailsVariantsService {
    private readonly versions = inject(CatalogVersionsService, {
        optional: true,
    });
    private readonly store = inject(XtreamStore);
    private readonly injector = inject(Injector);
    private readonly loaded = signal<LoadedVariants | null>(null);
    /** Episode IDs the viewer picked this visit; the latest pick wins. */
    private readonly picks = signal<number[]>([]);
    private requested: string | null = null;

    /** Series IDs of the merged variants besides the one on screen. */
    readonly siblingIds = computed(
        () => this.loaded()?.siblings.map((item) => item.seriesId) ?? [],
        { equal: (a, b) => a.join() === b.join() }
    );

    /** Loads (once per source, series and permission state) the variants. */
    watch(seriesId: () => number): void {
        const versions = this.versions;
        if (!versions?.reader.available) return;
        effect(
            () => {
                const id = seriesId();
                const owner = versions.owner();
                const sourceId = this.store.currentPlaylist()?.id;
                untracked(() => {
                    const key =
                        id && sourceId
                            ? JSON.stringify([
                                  sourceId,
                                  id,
                                  owner[1],
                                  owner[2],
                                  owner[3],
                                  (
                                      owner[5] as
                                          { hidden?: boolean }[] | undefined
                                  )?.map((category) => !!category.hidden),
                              ])
                            : null;
                    if (key === this.requested) return;
                    this.requested = key;
                    this.loaded.set(null);
                    this.picks.set([]);
                    if (key && sourceId) void this.load(key, sourceId, id);
                });
            },
            { injector: this.injector }
        );
    }

    pick(episodeId: number): void {
        this.picks.update((ids) => [
            ...ids.filter((id) => id !== episodeId),
            episodeId,
        ]);
    }

    /**
     * The series with its variants' episodes merged in. `watchedAt` makes the
     * most recently watched version represent an episode, so its own saved
     * progress is what the page shows.
     */
    merge<T extends XtreamSerieDetails & { series_id: number }>(
        item: T,
        watchedAt: (episodeId: number) => number
    ) {
        const loaded = this.loadedFor(item.series_id);
        if (!loaded?.siblings.length) return null;
        const picks = this.picks();
        return unifyCatalogEpisodes<XtreamSerieEpisode>(
            [
                { seriesId: item.series_id, episodes: item.episodes },
                ...loaded.siblings,
            ],
            (id) => {
                const picked = picks.indexOf(id);
                return picked >= 0
                    ? Number.MAX_SAFE_INTEGER - picks.length + picked
                    : watchedAt(id);
            }
        );
    }

    rowOf(seriesId: number): CatalogWork | undefined {
        const loaded = this.loaded();
        if (loaded?.primary.xtream_id === seriesId) return loaded.primary;
        return loaded?.siblings.find((item) => item.seriesId === seriesId)?.row;
    }

    private loadedFor(seriesId: number) {
        const loaded = this.loaded();
        return loaded?.primary.xtream_id === seriesId &&
            loaded.primary.source_id === this.store.currentPlaylist()?.id
            ? loaded
            : null;
    }

    private async load(key: string, sourceId: string, seriesId: number) {
        try {
            const page = await this.versions?.reader.read({
                sourceIds: [sourceId],
                kind: 'series',
                anchor: { sourceId, providerId: seriesId },
                limit: 100,
            });
            const primary = page?.items.find(
                (row) => row.xtream_id === seriesId
            );
            const playlist = this.store.currentPlaylist();
            if (
                !page ||
                !primary ||
                key !== this.requested ||
                playlist?.id !== sourceId
            )
                return;
            const rows = page.items
                .filter((row) => row.xtream_id !== seriesId)
                .slice(0, MAX_SIBLING_SERIES);
            if (!rows.length) return;
            const api = this.injector.get(XtreamApiService);
            const results = await Promise.all(
                rows.map(async (row): Promise<SerialVariant | null> => {
                    try {
                        const details = await api.getSeriesInfo(
                            {
                                serverUrl: playlist.serverUrl,
                                username: playlist.username,
                                password: playlist.password,
                                userAgent:
                                    playlist.userAgent?.trim() || undefined,
                            },
                            row.xtream_id
                        );
                        return {
                            seriesId: row.xtream_id,
                            row,
                            episodes: details?.episodes ?? {},
                        };
                    } catch {
                        // A variant that failed stays behind the picker.
                        return null;
                    }
                })
            );
            if (key !== this.requested) return;
            this.loaded.set({
                key,
                primary,
                siblings: results.filter(
                    (result): result is SerialVariant => result !== null
                ),
            });
        } catch {
            /* The single-version page remains fully usable. */
        }
    }
}
