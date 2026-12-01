import { Injectable, inject } from '@angular/core';
import type {
    CatalogQuery,
    CatalogWork,
} from '@iptvnator/shared/interfaces/catalog-index';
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
        if (items.length < 2) return items;
        const workOf = await this.workKeys(items, identify);
        const seen = new Set<string>();
        return items.filter((item) => {
            const work = workOf(item);
            if (!work) return true;
            if (seen.has(work)) return false;
            seen.add(work);
            return true;
        });
    }

    /**
     * The records belonging to the work of any target. Only versions the
     * current permissions show are named, so hidden or locked ones never
     * match.
     */
    async sameWork<T>(
        records: T[],
        targets: T[],
        identify: (item: T) => CatalogWorkIdentity | null
    ): Promise<T[]> {
        if (!records.length || !targets.length) return [];
        const workOf = await this.workKeys([...targets, ...records], identify);
        const wanted = new Set(targets.map(workOf).filter(Boolean));
        return records.filter((record) => wanted.has(workOf(record)));
    }

    /** Every visible version of one work inside the given sources. */
    async workVersions(
        identity: CatalogWorkIdentity,
        sourceIds: string[]
    ): Promise<CatalogWork[]> {
        const versions: CatalogWork[] = [];
        if (!this.available) return versions;
        for (;;) {
            const page = await this.read({
                sourceIds,
                kind: identity.kind,
                anchor: {
                    sourceId: identity.sourceId,
                    providerId: identity.providerId,
                },
                offset: versions.length,
                limit: 100,
            });
            if (!page?.items.length) return versions;
            versions.push(...page.items);
            if (versions.length >= page.total) return versions;
        }
    }

    private async workKeys<T>(
        items: T[],
        identify: (item: T) => CatalogWorkIdentity | null
    ): Promise<(item: T) => string | undefined> {
        const workOf = new Map<string, string>();
        const keyOf = (id: CatalogWorkIdentity) =>
            JSON.stringify([id.kind, id.sourceId, id.providerId]);
        const lookup = (item: T) => {
            const id = identify(item);
            return id ? workOf.get(keyOf(id)) : undefined;
        };
        if (!this.available) return lookup;
        try {
            for (const kind of ['movie', 'series'] as const) {
                const wanted = items
                    .map(identify)
                    .filter(
                        (id): id is CatalogWorkIdentity => id?.kind === kind
                    );
                // The reader accepts at most 100 sources and identities.
                for (let at = 0; at < wanted.length; at += 100) {
                    const identities = wanted.slice(at, at + 100);
                    const page = await this.read({
                        sourceIds: [
                            ...new Set(identities.map((i) => i.sourceId)),
                        ],
                        kind,
                        identities: identities.map(
                            ({ sourceId, providerId }) => ({
                                sourceId,
                                providerId,
                            })
                        ),
                        limit: 100,
                    });
                    // Category copies collapse, so 100 identities fit a page.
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
            workOf.clear();
        }
        return lookup;
    }
}

export interface CatalogWorkIdentity {
    sourceId: string;
    providerId: number;
    kind: 'movie' | 'series';
}
