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
    const join = (left: string, right: string) => {
        const a = find(left);
        const b = find(right);
        if (a !== b) parent.set(a < b ? b : a, a < b ? a : b);
    };
    const artwork = new Map<string, Map<string, CatalogIndexEvidence>>();
    for (const row of entries) {
        if (row.ambiguous || row.year !== null || row.tmdbId !== null) continue;
        for (const key of [row.matchKey, row.ratingKey].filter(
            Boolean
        ) as string[]) {
            const previous = seen.get(key);
            if (previous) join(previous, row.matchKey);
            seen.set(key, row.matchKey);
        }
        if (row.artworkKey) {
            let bucket = artwork.get(row.artworkKey);
            if (!bucket) {
                bucket = new Map();
                artwork.set(row.artworkKey, bucket);
            }
            bucket.set(row.versionKey, row);
        }
    }
    // Exact art can corroborate two differently marked copies within the same
    // source and strict title scope, even if the provider ratings differ.
    for (const bucket of artwork.values()) {
        if (bucket.size !== 2) continue;
        const [a, b] = bucket.values();
        if (a.titleTraits !== b.titleTraits) join(a.matchKey, b.matchKey);
    }
    return new Map(entries.map((row) => [row.versionKey, find(row.matchKey)]));
}
