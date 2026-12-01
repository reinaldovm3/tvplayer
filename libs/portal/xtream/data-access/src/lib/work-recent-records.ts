import type { CatalogReaderService } from '@iptvnator/services';

export interface WorkRecentRecord {
    playlistId: string;
    contentId: number;
    providerId: number;
    type: 'movie' | 'series';
}

interface RecentRow {
    /** Null for portable history, which is keyed by provider ID. */
    id: number | string | null;
    xtream_id?: number | string;
    type?: string;
}

/**
 * The OTHER recent records of the works being removed, so an explicit removal
 * drops the whole work. `readRows` must return a source's complete history
 * list. Only history records are named: saved progress is stored apart and is
 * never part of this removal.
 */
export async function otherWorkRecentRecords(
    reader: Pick<CatalogReaderService, 'available' | 'sameWork'>,
    targets: readonly WorkRecentRecord[],
    sourceIds: readonly string[],
    readRows: (playlistId: string) => Promise<readonly RecentRow[]>
): Promise<WorkRecentRecord[]> {
    if (!reader.available || !targets.length) return [];
    const saved: WorkRecentRecord[] = [];
    for (const playlistId of new Set(sourceIds)) {
        for (const row of await readRows(playlistId)) {
            const type = row.type === 'series' ? 'series' : row.type;
            if (type !== 'movie' && type !== 'series') continue;
            saved.push({
                playlistId,
                contentId: Number(row.id ?? row.xtream_id),
                providerId: Number(row.xtream_id),
                type,
            });
        }
    }
    const key = (record: WorkRecentRecord) =>
        `${record.playlistId}:${record.contentId}`;
    const known = new Set(targets.map(key));
    const matches = await reader.sameWork(saved, [...targets], (record) => ({
        sourceId: record.playlistId,
        providerId: record.providerId,
        kind: record.type,
    }));
    return matches.filter((record) => !known.has(key(record)));
}
