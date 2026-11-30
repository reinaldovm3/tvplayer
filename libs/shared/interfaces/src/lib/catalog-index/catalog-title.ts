/** Deliberately independent of presentation-only title cleanup. */
const technical =
    /(?:\[(L|LEG|LEGENDADO|DUB|DUBLADO|4K|UHD|2160P|1080P|720P|480P|SD|HDR10\+?|HDR|DV)\]|\s+(4K|UHD|2160P|1080P|720P|480P|DUBLADO|LEGENDADO))$/i;

export function catalogTitleKey(value: string): string {
    // Preserve punctuation/diacritics: similarity alone must never join works.
    return value.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function parseCatalogTitle(value: string) {
    let title = value.trim();
    const markers: string[] = [];
    let taggedYear: number | null = null;
    let conflictingYears = false;
    for (;;) {
        const tag = technical.exec(title);
        if (tag && title.slice(0, tag.index).trim()) {
            markers.unshift((tag[1] ?? tag[2]).toUpperCase());
            title = title.slice(0, tag.index).trim();
            continue;
        }
        const year = /\s*(?:\((\d{4})\)|\[(\d{4})\])$/.exec(title);
        const number = Number(year?.[1] ?? year?.[2]);
        if (
            year &&
            number >= 1800 &&
            number <= 2199 &&
            title.slice(0, year.index).trim()
        ) {
            conflictingYears ||= taggedYear !== null && taggedYear !== number;
            taggedYear = number;
            title = title.slice(0, year.index).trim();
            continue;
        }
        break;
    }
    const dubbed = markers.some((tag) => ['DUB', 'DUBLADO'].includes(tag));
    const subtitled = markers.some((tag) =>
        ['L', 'LEG', 'LEGENDADO'].includes(tag)
    );
    const qualities = new Set(
        markers.flatMap((tag) => {
            if (['4K', 'UHD', '2160P'].includes(tag)) return [2160];
            if (tag === '1080P') return [1080];
            if (tag === '720P') return [720];
            if (['480P', 'SD'].includes(tag)) return [480];
            return [];
        })
    );
    // Unrecognized bracketed suffixes (including DVR) are identity evidence,
    // never guessed technical metadata. Explicit cuts stay separate even by TMDB.
    const edition = Array.from(
        title.matchAll(
            /\[[^\]]+\]|\([^)]*\)|\b(?:extended|director'?s cut|theatrical|unrated|remastered|final cut|special edition|ultimate edition|redux|uncut|vers[aã]o estendida|corte do diretor|edi[cç][aã]o especial)\b/gi
        )
    )
        .map((match) => catalogTitleKey(match[0]))
        .sort()
        .join('|');
    return {
        title: catalogTitleKey(title),
        year: taggedYear,
        edition,
        ambiguous: conflictingYears,
        language:
            dubbed === subtitled
                ? ('unknown' as const)
                : dubbed
                  ? ('dubbed' as const)
                  : ('subtitled' as const),
        quality: qualities.size === 1 ? [...qualities][0] : null,
        dynamicRange: [
            ...new Set(markers.filter((tag) => /^(?:HDR|DV)/.test(tag))),
        ].sort(),
    };
}
