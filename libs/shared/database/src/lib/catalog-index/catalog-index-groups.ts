import type Database from 'better-sqlite3';
import {
    resolveSparseCatalogGroups,
    type CatalogIndexEvidence,
} from '@iptvnator/shared/interfaces/catalog-index';

/** Revisit only affected exact-title buckets, never the entire catalog. */
export function refreshSparseCatalogGroups(
    db: Database.Database,
    titles: Set<string>
): void {
    const select =
        db.prepare(`SELECT content_id,evidence FROM cine_catalog_entry
        WHERE json_extract(evidence,'$.title')=? AND json_extract(evidence,'$.year') IS NULL
        AND json_extract(evidence,'$.tmdbId') IS NULL`);
    const update = db.prepare(
        'UPDATE cine_catalog_entry SET work_id=? WHERE content_id=?'
    );
    const identity = db.prepare(
        'SELECT work_id FROM cine_catalog_identity WHERE match_key=?'
    );
    for (const title of titles) {
        const rows = select.all(title) as {
            content_id: number;
            evidence: string;
        }[];
        const evidence = rows.map(
            (row) => JSON.parse(row.evidence) as CatalogIndexEvidence
        );
        const groups = resolveSparseCatalogGroups(evidence);
        rows.forEach((row, i) => {
            const owner = identity.get(
                groups.get(evidence[i].versionKey) ?? evidence[i].matchKey
            ) as
                | {
                      work_id: string;
                  }
                | undefined;
            if (!owner) throw new Error('Catalog identity unavailable');
            update.run(owner.work_id, row.content_id);
        });
    }
}
