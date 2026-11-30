import type { CatalogIndexEvidence } from '../../catalog-index';

/** Additional sparse grouping preserves previous artwork groups. Strict tuples
 * prevent absent evidence from bridging conflicting known identities. */
export function resolveSparseCatalogGroups(
    entries: CatalogIndexEvidence[]
): Map<string, string> {
    const parent = new Map<string, string>();
    const seen = new Map<string, string>();
    const find = (key: string): string => {
        let root = key;
        while (parent.has(root)) root = parent.get(root) ?? root;
        while (parent.has(key)) {
            const next = parent.get(key) ?? root;
            parent.set(key, root);
            key = next;
        }
        return root;
    };
    for (const row of entries) {
        if (row.ambiguous || row.year !== null || row.tmdbId !== null) continue;
        for (const key of [row.matchKey, row.ratingKey].filter(
            Boolean
        ) as string[]) {
            const previous = seen.get(key);
            if (previous) {
                const a = find(previous),
                    b = find(row.matchKey);
                if (a !== b) parent.set(a < b ? b : a, a < b ? a : b);
            }
            seen.set(key, row.matchKey);
        }
    }
    return new Map(entries.map((row) => [row.versionKey, find(row.matchKey)]));
}

/** Manual groups use the same strict barriers, independently of rating/art. */
export function compatibleCatalogGroup(rows: CatalogIndexEvidence[]): boolean {
    const first = rows[0];
    return (
        !!first &&
        rows.every(
            (row) =>
                !row.ambiguous &&
                row.title === first.title &&
                row.year === first.year &&
                row.tmdbId === first.tmdbId &&
                row.originalTitle === first.originalTitle &&
                row.edition === first.edition
        )
    );
}

/** Conflicting provider-ID reuse retires an override without erasing it. */
export function catalogOverrideGuard(row: CatalogIndexEvidence): string {
    return JSON.stringify([
        row.title,
        row.year,
        row.tmdbId,
        row.originalTitle,
        row.edition,
    ]);
}
