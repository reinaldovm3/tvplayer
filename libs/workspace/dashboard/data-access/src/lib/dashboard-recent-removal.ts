import {
    type IXtreamDataSource,
    otherWorkRecentRecords,
} from '@iptvnator/portal/xtream/data-access';
import type {
    CatalogReaderService,
    DatabaseService,
} from '@iptvnator/services';
import {
    type PlaylistMeta,
    type PortalRecentItem,
    resolvePortalActivityWatchKind,
} from '@iptvnator/shared/interfaces';

interface DashboardRecentRemoval {
    /** Native history; false routes through the portable data source. */
    native: boolean;
    reader: CatalogReaderService;
    database: DatabaseService;
    dataSource: IXtreamDataSource;
    playlists: readonly PlaylistMeta[];
}

/** The dashboard spans sources: removing a card removes the work's history. */
export async function removeDashboardXtreamRecent(
    item: PortalRecentItem,
    { native, reader, database, dataSource, playlists }: DashboardRecentRemoval
): Promise<void> {
    const kind = resolvePortalActivityWatchKind(item);
    const others = kind
        ? await otherWorkRecentRecords(
              reader,
              [
                  {
                      playlistId: item.playlist_id,
                      contentId: Number(item.id),
                      providerId: Number(item.xtream_id),
                      type: kind,
                  },
              ],
              [
                  item.playlist_id,
                  ...playlists
                      .filter((meta) => meta.serverUrl)
                      .map((meta) => meta._id),
              ],
              (playlistId) =>
                  native
                      ? database.getRecentItemsOrThrow(playlistId)
                      : dataSource.getRecentItems(playlistId)
          )
        : [];
    const records = [
        {
            playlistId: item.playlist_id,
            contentId: Number(item.id),
            providerId: Number(item.xtream_id),
            type: item.type as 'live' | 'movie' | 'series',
        },
        ...others,
    ];
    for (const { playlistId, contentId, providerId, type } of records) {
        if (native) await database.removeRecentItem(contentId, playlistId);
        else
            await dataSource.removeRecentItem(
                { id: contentId, type, providerId },
                playlistId
            );
    }
}
