import { Signal, effect, inject, untracked } from '@angular/core';
import { XtreamStore } from '@iptvnator/portal/xtream/data-access';
import {
    catalogStreamTraits,
    providerVodMetadataOf,
} from '@iptvnator/portal/shared/data-access';
import { CatalogVersionsService } from './catalog-versions.service';

interface VersionPlaybackBindings {
    id: Signal<number>;
    streamInfo?: Signal<unknown>;
    ready: Signal<boolean>;
    loadPosition: (sourceId: string, providerId: number) => Promise<unknown>;
    start: () => Promise<unknown>;
}

/** Only a deliberate modal selection can create a route-to-route play handoff. */
export function injectCatalogVersionPlayback(
    bindings: VersionPlaybackBindings
) {
    const versions = inject(CatalogVersionsService, { optional: true });
    const store = inject(XtreamStore);
    const current = (sourceId: string, id: number) =>
        store.currentPlaylist()?.id === sourceId && bindings.id() === id;
    if (versions)
        effect(() => {
            const row = versions.pendingPlay();
            if (
                !row ||
                !current(row.source_id, row.xtream_id) ||
                !bindings.ready()
            )
                return;
            untracked(() => {
                versions.pendingPlay.set(null);
                void (async () => {
                    try {
                        await bindings.loadPosition(
                            row.source_id,
                            row.xtream_id
                        );
                        if (
                            current(row.source_id, row.xtream_id) &&
                            bindings.ready() &&
                            (await versions.validate(row)) &&
                            current(row.source_id, row.xtream_id)
                        )
                            await bindings.start();
                    } catch {
                        /* Failed validation never starts another version. */
                    }
                })();
            });
        });
    return async (): Promise<boolean> => {
        if (!versions) return false;
        const id = bindings.id();
        const sourceId = store.currentPlaylist()?.id;
        const info = bindings.streamInfo?.();
        const result = info
            ? await versions.choose(
                  'movie',
                  id,
                  catalogStreamTraits(providerVodMetadataOf({ info }))
              )
            : await versions.choose('movie', id);
        if (!result.handled) return false;
        if (
            !result.row ||
            !sourceId ||
            !current(sourceId, id) ||
            !bindings.ready()
        )
            return true;
        if (result.row.xtream_id !== id || result.row.source_id !== sourceId)
            await versions.open(result.row, 'movie', true);
        else await bindings.start();
        return true;
    };
}
