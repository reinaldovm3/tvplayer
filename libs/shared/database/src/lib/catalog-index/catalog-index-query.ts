import type Database from 'better-sqlite3';
import type {
    CatalogPage,
    CatalogQuery,
    CatalogWork,
} from '@iptvnator/shared/interfaces/catalog-index';

/** Read-only and worker-owned. Null means the legacy catalog must remain available. */
export function readCatalogPage(
    db: Database.Database,
    request: CatalogQuery,
    locked: boolean
): CatalogPage | null {
    if (
        !request ||
        !Array.isArray(request.sourceIds) ||
        !request.sourceIds.length ||
        request.sourceIds.length > 100 ||
        request.sourceIds.some((id) => typeof id !== 'string' || !id) ||
        !['movie', 'series'].includes(request.kind)
    )
        throw new Error('Invalid catalog scope');
    const limit = Math.max(1, Math.min(100, Math.trunc(request.limit || 48)));
    const offset = Math.max(0, Math.trunc(request.offset || 0));
    if (!Number.isSafeInteger(limit) || !Number.isSafeInteger(offset))
        throw new Error('Invalid catalog page');
    if (
        !db
            .prepare(
                "SELECT count(*) FROM sqlite_master WHERE name IN ('cine_catalog_state','cine_catalog_rules','cine_catalog_override') HAVING count(*)=3"
            )
            .get()
    )
        return null;
    return db.transaction(() => {
        const state = db
            .prepare('SELECT * FROM cine_catalog_state WHERE id=1')
            .get() as { seeded: number; revision: number };
        if (
            !state?.seeded ||
            db.prepare('SELECT 1 FROM cine_catalog_dirty LIMIT 1').get() ||
            db.prepare('SELECT 1 FROM cine_catalog_source_scan LIMIT 1').get()
        )
            return null;
        const params: (string | number)[] = [
            ...request.sourceIds,
            request.kind,
        ];
        let where = `p.id IN (${request.sourceIds.map(() => '?').join(',')}) AND p.type='xtream'
            AND c.type=? AND cat.hidden=0 ${locked ? 'AND cat.locked=0' : ''}
            AND CASE WHEN json_valid(p.payload) THEN CASE WHEN json_type(p.payload,'$.xtreamContentTypes')='array'
                THEN EXISTS(SELECT 1 FROM json_each(p.payload,'$.xtreamContentTypes') t WHERE t.value=c.type)
                ELSE 1 END ELSE 1 END`;
        if (request.categoryId !== undefined) {
            where += ' AND cat.id=?';
            params.push(request.categoryId);
        }
        if (request.query?.trim()) {
            where += ' AND instr(lower(c.title),lower(?))>0';
            params.push(request.query.trim());
        }
        if (request.minRating != null) {
            where += ' AND CAST(c.rating AS REAL)>=?';
            params.push(request.minRating);
        }
        const eligible = `SELECT c.id,c.category_id,c.xtream_id,c.title,c.poster_url,c.rating,c.added,
            p.id source_id,p.name source_name,COALESCE(o.group_id,e.work_id) work_id,e.evidence,e.version_key
            FROM content c JOIN categories cat ON cat.id=c.category_id JOIN playlists p ON p.id=cat.playlist_id
            LEFT JOIN cine_catalog_entry e ON e.content_id=c.id
            LEFT JOIN cine_catalog_override o ON o.version_key=e.version_key
                AND json_extract(e.evidence,'$.ambiguous')=0
                AND o.guard=json_array(json_extract(e.evidence,'$.title'),json_extract(e.evidence,'$.year'),
                    json_extract(e.evidence,'$.tmdbId'),json_extract(e.evidence,'$.originalTitle'),json_extract(e.evidence,'$.edition'))
            WHERE ${where}`;
        // External writes or a partial index must never drop unprojected rows.
        if (
            db
                .prepare(
                    `SELECT 1 FROM (${eligible}) WHERE work_id IS NULL LIMIT 1`
                )
                .get(...params)
        )
            return null;
        let cte = `WITH visible AS (${eligible}), copies AS (
            SELECT *,row_number() OVER(PARTITION BY version_key ORDER BY id) copy FROM visible),
            versions AS (SELECT * FROM copies WHERE copy=1)`;
        let selected = 'versions';
        if (request.providerIds) {
            if (
                !request.providerIds.length ||
                request.providerIds.length > 100 ||
                request.providerIds.some(
                    (id) => !Number.isSafeInteger(id) || id <= 0
                )
            )
                throw new Error('Invalid catalog selection');
            cte += `, picked AS (SELECT * FROM versions WHERE xtream_id IN (${request.providerIds.map(() => '?').join(',')}))`;
            params.push(...request.providerIds);
            selected = 'picked';
        }
        if (request.anchor) {
            if (
                !request.sourceIds.includes(request.anchor.sourceId) ||
                !Number.isSafeInteger(request.anchor.providerId)
            )
                throw new Error('Invalid catalog anchor');
            cte +=
                ', selected AS (SELECT * FROM versions WHERE work_id IN (SELECT work_id FROM versions WHERE source_id=? AND xtream_id=?))';
            params.push(request.anchor.sourceId, request.anchor.providerId);
            selected = 'selected';
        }
        if (request.versionId !== undefined) {
            cte += `, exact_version AS (SELECT * FROM ${selected} WHERE id=?)`;
            params.push(request.versionId);
            selected = 'exact_version';
        }
        const total = (
            db
                .prepare(
                    `${cte} SELECT count(${request.anchor || request.versions ? '*' : 'DISTINCT work_id'}) n FROM ${selected}`
                )
                .get(...params) as { n: number }
        ).n;
        const orders: Record<string, string> = {
            'name-asc': "json_extract(evidence,'$.title') COLLATE NOCASE ASC",
            'name-desc': "json_extract(evidence,'$.title') COLLATE NOCASE DESC",
            'date-asc': 'CAST(added AS INTEGER) ASC',
            'date-desc': 'CAST(added AS INTEGER) DESC',
            'rating-asc': 'CAST(rating AS REAL) ASC',
            'rating-desc': 'CAST(rating AS REAL) DESC',
        };
        const order = request.anchor
            ? "CASE json_extract(evidence,'$.language') WHEN 'dubbed' THEN 0 WHEN 'subtitled' THEN 1 ELSE 2 END, CAST(json_extract(evidence,'$.quality') AS INTEGER) DESC"
            : orders[request.sort || 'date-desc'] || orders['date-desc'];
        const fields = `*, json_object('language',json_extract(evidence,'$.language'),'quality',json_extract(evidence,'$.quality'),'dynamicRange',json(json_extract(evidence,'$.dynamicRange'))) trait`;
        const sql =
            request.anchor || request.versions
                ? `${cte} SELECT *,1 versionCount,'[]' traits FROM ${selected} ORDER BY ${order},id LIMIT ? OFFSET ?`
                : `${cte}, ranked AS (SELECT ${fields},row_number() OVER(PARTITION BY work_id ORDER BY ${order},id) representative FROM versions),
                groups AS (SELECT work_id,count(*) versionCount,json_group_array(DISTINCT json(trait)) traits FROM ranked GROUP BY work_id)
                SELECT r.*,g.versionCount,g.traits FROM ranked r JOIN groups g ON g.work_id=r.work_id WHERE representative=1 ORDER BY ${order},id LIMIT ? OFFSET ?`;
        const rows = db.prepare(sql).all(...params, limit, offset) as (Omit<
            CatalogWork,
            'evidence' | 'traits'
        > & { evidence: string; traits: string })[];
        return {
            revision: state.revision,
            total,
            items: rows.map((row) => ({
                ...row,
                evidence: JSON.parse(row.evidence),
                traits: JSON.parse(row.traits),
            })),
        };
    })();
}
