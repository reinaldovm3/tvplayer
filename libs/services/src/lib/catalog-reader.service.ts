import { Injectable, inject } from '@angular/core';
import type { CatalogQuery } from '@iptvnator/shared/interfaces/catalog-index';
import { RuntimeCapabilitiesService } from './runtime-capabilities.service';
import { ParentalLockService } from './parental-lock/parental-lock.service';

/** Optional bridge; portable consumers can fall back when no local index exists. */
@Injectable({ providedIn: 'root' })
export class CatalogReaderService {
    private readonly runtime = inject(RuntimeCapabilitiesService);
    private readonly parental = inject(ParentalLockService);
    get available(): boolean {
        return (
            this.runtime.supportsXtreamSqliteDataSource &&
            typeof window.electron?.dbCatalogPage === 'function'
        );
    }
    async read(request: CatalogQuery) {
        const withheld = { revision: -1, total: 0, items: [] };
        if (this.parental.withholdsEverything()) return withheld;
        const version = this.parental.version();
        const bridge = this.available
            ? window.electron.dbCatalogPage
            : undefined;
        const result = bridge ? await bridge(request) : null;
        return this.parental.withholdsEverything() ||
            this.parental.version() !== version
            ? withheld
            : result;
    }

    /**
     * Display-only: keeps the first entry of each grouped work, in list order.
     * Stored favorites and history are never touched. Entries without an
     * index answer (other protocols, hidden, locked, index busy) all stay.
     */
    async uniqueByWork<T>(
        items: T[],
        identify: (item: T) => CatalogWorkIdentity | null
    ): Promise<T[]> {
        if (!this.available || items.length < 2) return items;
        const workOf = new Map<string, string>();
        const keyOf = (id: CatalogWorkIdentity) =>
            JSON.stringify([id.kind, id.sourceId, id.providerId]);
        try {
            for (const kind of ['movie', 'series'] as const) {
                const wanted = items
                    .map(identify)
                    .filter(
                        (id): id is CatalogWorkIdentity => id?.kind === kind
                    );
                if (wanted.length < 2) continue;
                const sourceIds = [...new Set(wanted.map((i) => i.sourceId))];
                // The reader accepts at most 100 sources and identities.
                for (let at = 0; at < wanted.length; at += 100) {
                    const slice = wanted.slice(at, at + 100);
                    const page = await this.read({
                        sourceIds: sourceIds.slice(0, 100),
                        kind,
                        identities: slice.filter((i) =>
                            sourceIds.slice(0, 100).includes(i.sourceId)
                        ),
                        limit: 100,
                    });
                    for (const row of page?.items ?? [])
                        workOf.set(
                            keyOf({
                                kind,
                                sourceId: row.source_id,
                                providerId: row.xtream_id,
                            }),
                            row.work_id
                        );
                }
            }
        } catch {
            return items;
        }
        const seen = new Set<string>();
        return items.filter((item) => {
            const id = identify(item);
            const work = id ? workOf.get(keyOf(id)) : undefined;
            if (!work) return true;
            if (seen.has(work)) return false;
            seen.add(work);
            return true;
        });
    }
}

export interface CatalogWorkIdentity {
    sourceId: string;
    providerId: number;
    kind: 'movie' | 'series';
}
