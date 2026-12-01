import { of } from 'rxjs';
import type { UnifiedCollectionItem } from '@iptvnator/portal/shared/util';
import { UnifiedFavoritesDataService } from './unified-favorites-data.service';
import { UnifiedRecentDataService } from './unified-recent-data.service';

const item = (xtreamId: number, playlistId = 'synthetic-a') =>
    ({
        uid: `xtream::${playlistId}::${xtreamId}`,
        sourceType: 'xtream',
        contentType: 'series',
        playlistId,
        xtreamId,
        contentId: xtreamId * 10,
    }) as UnifiedCollectionItem;
// 1, 2 and 3 are one work; 9 is another.
const catalogReader = {
    available: true,
    sameWork: async <T>(records: T[]) =>
        records.filter((record) => {
            const value = record as { xtreamId?: number; providerId?: number };
            return (value.xtreamId ?? value.providerId) !== 9;
        }),
};
const playlistsService = {
    getAllPlaylists: () =>
        of([
            { _id: 'synthetic-a', serverUrl: 'http://a.test' },
            { _id: 'synthetic-b', serverUrl: 'http://b.test' },
        ]),
};

describe('explicit removal of a grouped work', () => {
    function favorites() {
        const dbRemoveFavorite = jest.fn().mockResolvedValue(undefined);
        const service = Object.assign(
            Object.create(UnifiedFavoritesDataService.prototype),
            {
                catalogReader,
                playlistsService,
                getPlaylistFavorites: async (id: string) =>
                    id === 'synthetic-a'
                        ? [item(1), item(2), item(9)]
                        : [item(3, 'synthetic-b')],
                xtreamFavoritesBridge: async () => ({ dbRemoveFavorite }),
            }
        ) as UnifiedFavoritesDataService;
        return { service, dbRemoveFavorite };
    }

    it.each([
        ['playlist', [20, 10]],
        ['all', [20, 30, 10]],
    ] as const)('unfavorites within the %s view', async (scope, removed) => {
        const { service, dbRemoveFavorite } = favorites();
        await service.removeFavorite(item(1), scope);
        expect(dbRemoveFavorite.mock.calls.map(([id]) => id)).toEqual(removed);
    });

    it('clears the versions hidden behind the listed cards', async () => {
        const { service, dbRemoveFavorite } = favorites();
        await service.clearFavorites([item(1)], 'playlist');
        expect(dbRemoveFavorite.mock.calls.map(([id]) => id).sort()).toEqual([
            10, 20,
        ]);
    });

    it('removes the work from history without touching progress', async () => {
        const dbService = {
            getRecentItemsOrThrow: async () =>
                [1, 2, 9].map((id) => ({
                    id: id * 10,
                    xtream_id: id,
                    type: 'series',
                })),
            removeRecentItem: jest.fn(),
            removeRecentItemsBatch: jest.fn().mockResolvedValue(true),
            clearPlaybackPosition: jest.fn(),
        };
        const service = Object.assign(
            Object.create(UnifiedRecentDataService.prototype),
            {
                catalogReader,
                playlistsService,
                dbService,
                runtime: { supportsPortalActivityStorage: true },
                history: { active: () => false },
            }
        ) as UnifiedRecentDataService;

        await service.removeRecentItem(item(1), 'playlist');

        expect(dbService.removeRecentItemsBatch).toHaveBeenCalledWith([
            { contentId: 10, playlistId: 'synthetic-a' },
            { contentId: 20, playlistId: 'synthetic-a' },
        ]);
        expect(dbService.clearPlaybackPosition).not.toHaveBeenCalled();
    });
});
