import type Database from 'better-sqlite3';
import { createHash } from 'node:crypto';
import { refreshSparseCatalogGroups } from './catalog-index-groups';
import type {
    CatalogIndexClassifier,
    CatalogIndexEvidence,
    CatalogIndexInput,
} from '@iptvnator/shared/interfaces/catalog-index';

interface RawEntry {
    category_name: string;
    poster_url: string | null;
    rating: string | null;
    id: number;
    source_id: string;
    xtream_id: number;
    type: 'movie' | 'series';
    title: string;
    original_title: string | null;
    tmdb_id: number | null;
    release_year: number | null;
}

export interface CatalogIndexEntry {
    content_id: number;
    version_key: string;
    source_id: string;
    work_id: string;
    evidence: string;
}

const eligible = `SELECT c.id, cat.playlist_id AS source_id, c.xtream_id, c.type,
    c.title, c.original_title, c.tmdb_id, c.release_year, c.poster_url, c.rating, cat.name AS category_name
    FROM content c JOIN categories cat ON cat.id = c.category_id
    JOIN playlists p ON p.id = cat.playlist_id
    WHERE c.id = ? AND p.type = 'xtream' AND cat.hidden = 0
    AND c.type IN ('movie', 'series') AND c.xtream_id > 0
    AND CASE WHEN json_valid(p.payload) THEN
        CASE WHEN json_type(p.payload, '$.xtreamContentTypes') = 'array' THEN
            EXISTS(SELECT 1 FROM json_each(p.payload, '$.xtreamContentTypes') t WHERE t.value = c.type)
        ELSE 1 END ELSE 1 END`;

function input(row: RawEntry): CatalogIndexInput {
    return {
        categoryName: row.category_name,
        artworkDigest: row.poster_url?.trim()
            ? createHash('sha256').update(row.poster_url.trim()).digest('hex')
            : undefined,
        rating: row.rating?.trim() ? Number(row.rating) : null,
        sourceId: row.source_id,
        corroboration:
            row.poster_url?.trim() &&
            Number(row.rating) > 0 &&
            Number(row.rating) <= 10
                ? createHash('sha256')
                      .update(
                          JSON.stringify([
                              row.poster_url.trim(),
                              Number(row.rating),
                          ])
                      )
                      .digest('hex')
                : undefined,
        providerId: row.xtream_id,
        kind: row.type,
        title: row.title,
        originalTitle: row.original_title,
        tmdbId: row.tmdb_id,
        year: row.release_year,
    };
}

function compatibleEnrichment(
    old: CatalogIndexEvidence,
    next: CatalogIndexEvidence
): boolean {
    return (
        old.versionKey === next.versionKey &&
        !old.ambiguous &&
        !next.ambiguous &&
        old.edition === next.edition &&
        (old.tmdbId === null || old.tmdbId === next.tmdbId) &&
        (old.year === null || old.year === next.year) &&
        (old.title === next.title ||
            Boolean(
                old.originalTitle && old.originalTitle === next.originalTitle
            ))
    );
}

function previousEvidence(value: string): CatalogIndexEvidence | null {
    try {
        return JSON.parse(value) as CatalogIndexEvidence;
    } catch {
        return null;
    }
}

/** Adapter accepts the portable classifier; SQLite never owns matching policy. */
export function createCatalogIndexStore(
    db: Database.Database,
    classify: CatalogIndexClassifier
) {
    const raw = db.prepare(eligible);
    const affectedTitles = new Set<string>();
    const previous = db.prepare(
        'SELECT * FROM cine_catalog_entry WHERE content_id = ?'
    );
    const identity = db.prepare(
        'SELECT work_id FROM cine_catalog_identity WHERE match_key = ?'
    );
    const ownerCount = db.prepare(
        'SELECT count(*) AS n FROM cine_catalog_entry WHERE work_id = ?'
    );
    const moveIdentity = db.prepare(
        'UPDATE cine_catalog_identity SET match_key = ? WHERE work_id = ?'
    );
    const addIdentity = db.prepare(
        'INSERT INTO cine_catalog_identity VALUES(?, ?)'
    );
    const write =
        db.prepare(`INSERT INTO cine_catalog_entry VALUES(?, ?, ?, ?, ?)
        ON CONFLICT(content_id) DO UPDATE SET version_key=excluded.version_key,
        source_id=excluded.source_id, work_id=excluded.work_id, evidence=excluded.evidence`);
    const remove = db.prepare(
        'DELETE FROM cine_catalog_entry WHERE content_id = ?'
    );
    const clean = db.prepare(
        'DELETE FROM cine_catalog_dirty WHERE content_id = ?'
    );

    function project(id: number): boolean {
        const row = raw.get(id) as RawEntry | undefined;
        const old = previous.get(id) as CatalogIndexEntry | undefined;
        if (old) affectedTitles.add(JSON.parse(old.evidence).title);
        if (!row) {
            if (old) remove.run(id);
            return Boolean(old);
        }
        const evidence = classify(input(row));
        affectedTitles.add(evidence.title);
        const json = JSON.stringify(evidence);
        if (old?.evidence === json) return false;
        let workId = (
            identity.get(evidence.matchKey) as { work_id: string } | undefined
        )?.work_id;
        const oldEvidence = old ? previousEvidence(old.evidence) : null;
        if (
            !workId &&
            old &&
            oldEvidence &&
            compatibleEnrichment(oldEvidence, evidence) &&
            (ownerCount.get(old.work_id) as { n: number }).n === 1
        ) {
            workId = old.work_id;
            moveIdentity.run(evidence.matchKey, workId);
        }
        if (!workId) {
            workId = `work:${evidence.matchKey}`;
            // A previously renamed identity can still own this deterministic ID.
            let collision = 0;
            const initialId = workId;
            while (
                db
                    .prepare(
                        'SELECT 1 FROM cine_catalog_identity WHERE work_id = ?'
                    )
                    .get(workId)
            ) {
                workId = `${initialId}:${++collision}`;
            }
            addIdentity.run(evidence.matchKey, workId);
        }
        write.run(id, evidence.versionKey, row.source_id, workId, json);
        return true;
    }

    /** One bounded synchronous transaction; caller yields between batches. */
    function batch(requestedSize = 250): {
        processed: number;
        changed: number;
        pending: boolean;
    } {
        const size = Math.max(
            1,
            Math.min(1000, Math.trunc(requestedSize) || 250)
        );
        return db.transaction(() => {
            affectedTitles.clear();
            let ids = (
                db
                    .prepare(
                        'SELECT content_id AS id FROM cine_catalog_dirty ORDER BY content_id LIMIT ?'
                    )
                    .all(size) as { id: number }[]
            ).map((row) => row.id);
            if (!ids.length) {
                const scan = db
                    .prepare(
                        'SELECT source_id, cursor FROM cine_catalog_source_scan LIMIT 1'
                    )
                    .get() as { source_id: string; cursor: number } | undefined;
                if (scan) {
                    ids = (
                        db
                            .prepare(
                                `SELECT c.id FROM content c JOIN categories cat ON cat.id=c.category_id
                        WHERE cat.playlist_id=? AND c.id>? AND c.type IN ('movie','series')
                        UNION SELECT content_id AS id FROM cine_catalog_entry WHERE source_id=? AND content_id>?
                        ORDER BY id LIMIT ?`
                            )
                            .all(
                                scan.source_id,
                                scan.cursor,
                                scan.source_id,
                                scan.cursor,
                                size
                            ) as { id: number }[]
                    ).map((row) => row.id);
                    if (ids.length)
                        db.prepare(
                            'UPDATE cine_catalog_source_scan SET cursor=? WHERE source_id=?'
                        ).run(ids[ids.length - 1], scan.source_id);
                    else
                        db.prepare(
                            'DELETE FROM cine_catalog_source_scan WHERE source_id=?'
                        ).run(scan.source_id);
                } else {
                    const state = db
                        .prepare(
                            'SELECT cursor, seeded FROM cine_catalog_state WHERE id=1'
                        )
                        .get() as { cursor: number; seeded: number };
                    if (!state.seeded) {
                        ids = (
                            db
                                .prepare(
                                    `SELECT id FROM content WHERE id>? ORDER BY id LIMIT ?`
                                )
                                .all(state.cursor, size) as { id: number }[]
                        ).map((row) => row.id);
                        if (ids.length)
                            db.prepare(
                                'UPDATE cine_catalog_state SET cursor=? WHERE id=1'
                            ).run(ids[ids.length - 1]);
                        else
                            db.prepare(
                                'UPDATE cine_catalog_state SET seeded=1 WHERE id=1'
                            ).run();
                    }
                }
            }
            let changed = 0;
            for (const id of ids) {
                if (project(id)) changed++;
                clean.run(id);
            }
            if (changed) refreshSparseCatalogGroups(db, affectedTitles);
            if (changed)
                db.prepare(
                    'UPDATE cine_catalog_state SET revision=revision+1 WHERE id=1'
                ).run();
            const pending = Boolean(
                db
                    .prepare(
                        `SELECT 1 FROM cine_catalog_dirty UNION ALL
                SELECT 1 FROM cine_catalog_source_scan UNION ALL
                SELECT 1 FROM cine_catalog_state WHERE seeded=0 LIMIT 1`
                    )
                    .get()
            );
            return { processed: ids.length, changed, pending };
        })();
    }

    return {
        batch,
        /** Revisit current rows, retaining identity registry and the usable projection. */
        rebuild: () =>
            db.transaction(() => {
                db.prepare(
                    'UPDATE cine_catalog_state SET cursor=0, seeded=0 WHERE id=1'
                ).run();
                db.exec(
                    'INSERT OR IGNORE INTO cine_catalog_dirty SELECT content_id FROM cine_catalog_entry'
                );
            })(),
        /** Worker/internal only. Consumers must apply current source/category/parental visibility. */
        entries: (limit = 250, afterId = 0): CatalogIndexEntry[] =>
            db
                .prepare(
                    'SELECT * FROM cine_catalog_entry WHERE content_id>? ORDER BY content_id LIMIT ?'
                )
                .all(
                    afterId,
                    Math.max(1, Math.min(1000, Math.trunc(limit) || 250))
                ) as CatalogIndexEntry[],
    };
}
