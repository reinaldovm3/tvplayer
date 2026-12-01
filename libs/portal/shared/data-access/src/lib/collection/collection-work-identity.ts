import type { CatalogWorkIdentity } from '@iptvnator/services';
import type { UnifiedCollectionItem } from '@iptvnator/portal/shared/util';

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
