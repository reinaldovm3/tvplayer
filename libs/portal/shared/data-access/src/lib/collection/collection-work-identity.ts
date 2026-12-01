import type { CatalogWorkIdentity } from '@iptvnator/services';
import type { UnifiedCollectionItem } from '@iptvnator/portal/shared/util';
import type { PlaylistsService } from '@iptvnator/services';
import { firstValueFrom } from 'rxjs';

export function collectionWorkIdentity(
    item: UnifiedCollectionItem
): CatalogWorkIdentity | null {
    const providerId = Number(item.xtreamId);
    return item.sourceType === 'xtream' &&
        (item.contentType === 'movie' || item.contentType === 'series') &&
        Number.isSafeInteger(providerId)
        ? { sourceId: item.playlistId, providerId, kind: item.contentType }
        : null;
}

/** The Xtream sources of the active profile, always including `current`. */
export async function xtreamSourceIds(
    playlists: PlaylistsService,
    current: string
): Promise<string[]> {
    const all = await firstValueFrom(playlists.getAllPlaylists());
    return [
        ...new Set([
            current,
            ...all.filter((meta) => meta.serverUrl).map((meta) => meta._id),
        ]),
    ];
}
