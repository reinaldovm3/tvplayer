import { computed, type Signal, signal } from '@angular/core';
import type {
    PlaybackPositionData,
    PlayerContentInfo,
    XtreamSerieEpisode,
} from '@iptvnator/shared/interfaces';
import type { CatalogUnifiedEpisodes } from '@iptvnator/shared/interfaces/catalog-index';
import type { XtreamSerieDetailsView } from './serial-details-playback.service';
import type { SerialDetailsVariantsService } from './serial-details-variants.service';

/**
 * The page's merged view of a series. It changes only when the variants or
 * the representing episodes change, not on every saved progress tick.
 */
export class SerialDetailsVariantView {
    private readonly base = signal<XtreamSerieDetailsView | null>(null);
    private readonly unified = computed(
        () => {
            const item = this.base();
            if (!item || !this.variants) return null;
            const positions = this.positions();
            return this.variants.merge(item, (id) => {
                const position = positions.get(id);
                if (!position) return 0;
                return Date.parse(String(position.updatedAt ?? '')) || 1;
            });
        },
        { equal: (a, b) => signature(a) === signature(b) }
    );

    constructor(
        private readonly variants: SerialDetailsVariantsService | null,
        private readonly positions: Signal<
            ReadonlyMap<number, PlaybackPositionData>
        >
    ) {}

    /** Call from a reactive context: it re-runs when the merged list changes. */
    apply(item: XtreamSerieDetailsView): XtreamSerieDetailsView {
        this.base.set(item);
        const unified = this.unified();
        return unified ? { ...item, episodes: unified.episodes } : item;
    }

    versionsOf(episodeId: number) {
        return this.unified()?.options.get(episodeId) ?? [];
    }

    ownerOf(episodeId: number): number | undefined {
        return this.unified()?.owners.get(episodeId);
    }

    /** An external session of any merged variant belongs to this page. */
    sessionSeriesId(
        info: PlayerContentInfo | undefined,
        routeSeriesId: number | undefined
    ): number | undefined {
        const id = info?.seriesXtreamId;
        return id && this.variants?.siblingIds().includes(id)
            ? id
            : routeSeriesId;
    }
}

function signature(
    unified: CatalogUnifiedEpisodes<XtreamSerieEpisode> | null
): string {
    return unified
        ? JSON.stringify([unified.episodes, [...unified.owners]])
        : '';
}
