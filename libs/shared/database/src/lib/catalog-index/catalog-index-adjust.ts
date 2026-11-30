import type Database from 'better-sqlite3';
import { randomUUID } from 'node:crypto';
import {
    catalogOverrideGuard,
    compatibleCatalogGroup,
    type CatalogAdjustment,
} from '@iptvnator/shared/interfaces/catalog-index';
import { readCatalogPage } from './catalog-index-query';

/** Only projection sidecars are writable. Validation and mutation share a transaction. */
export function adjustCatalog(
    db: Database.Database,
    request: CatalogAdjustment,
    locked: boolean
): void {
    if (
        !request ||
        !['group', 'separate', 'reset'].includes(request.action) ||
        !Array.isArray(request.versions) ||
        !request.versions.length ||
        request.versions.length > 100 ||
        request.versions.some(
            (v) =>
                !v ||
                !Number.isSafeInteger(v.providerId) ||
                v.providerId <= 0 ||
                typeof v.workId !== 'string'
        ) ||
        new Set(request.versions.map((v) => v.providerId)).size !==
            request.versions.length
    )
        throw new Error('Invalid catalog adjustment');
    db.transaction(() => {
        const page = readCatalogPage(
            db,
            {
                sourceIds: [request.sourceId],
                kind: request.kind,
                versions: true,
                providerIds: request.versions.map((v) => v.providerId),
                limit: 100,
            },
            locked
        );
        if (
            !page ||
            page.revision !== request.revision ||
            page.total !== request.versions.length ||
            page.items.some(
                (row) =>
                    request.versions.find((v) => v.providerId === row.xtream_id)
                        ?.workId !== row.work_id
            )
        )
            throw new Error('Catalog selection changed');
        if (
            request.action === 'group' &&
            (page.total < 2 ||
                !compatibleCatalogGroup(page.items.map((row) => row.evidence)))
        )
            throw new Error('Incompatible catalog selection');
        const groupId = `manual:${randomUUID()}`;
        const write =
            db.prepare(`INSERT INTO cine_catalog_override VALUES(?,?,?)
            ON CONFLICT(version_key) DO UPDATE SET group_id=excluded.group_id,guard=excluded.guard`);
        const remove = db.prepare(
            'DELETE FROM cine_catalog_override WHERE version_key=?'
        );
        for (const row of page.items) {
            if (request.action === 'reset') remove.run(row.evidence.versionKey);
            else
                write.run(
                    row.evidence.versionKey,
                    request.action === 'group'
                        ? groupId
                        : `separate:${row.evidence.versionKey}`,
                    catalogOverrideGuard(row.evidence)
                );
        }
        db.prepare(
            'UPDATE cine_catalog_state SET revision=revision+1 WHERE id=1'
        ).run();
    })();
}
