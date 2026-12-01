/** Deliberately independent of presentation-only title cleanup. */
const technical =
    /(?:\[([^\]]+)\]|\(([^()]+)\)|\s+(4K|UHD|2160P|1080P|720P|480P|DUBLADO|LEGENDADO))$/i;
const marker =
    /^(?:L|LEG|LEGENDAD[OA]|DUB|DUBLAD[OA]|4K|UHD|2160P|FHD|1080P|720P|480P|SD|HDR10\+?|HDR|DV)$/;

function trailingMarkers(title: string) {
    const tag = technical.exec(title);
    if (!tag || !title.slice(0, tag.index).trim()) return null;
    const markers = (tag[1] ?? tag[2] ?? tag[3])
        .trim()
        .toUpperCase()
        .split(/\s*[/,]\s*|\s+/);
    return markers.every((value) => marker.test(value))
        ? { index: tag.index, markers }
        : null;
}

export function catalogTitleKey(value: string): string {
    // Preserve punctuation/diacritics: similarity alone must never join works.
    return value.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Presentation retains original casing; the matching key intentionally does not. */
export function catalogDisplayTitle(value: string): string {
    let title = value.trim();
    for (;;) {
        const tag =
            trailingMarkers(title) ??
            /\s*(?:\((?:18|19|20|21)\d{2}\)|\[(?:18|19|20|21)\d{2}\])$/.exec(
                title
            );
        if (!tag || !title.slice(0, tag.index).trim()) return title;
        title = title.slice(0, tag.index).trim();
    }
}

export function parseCatalogTitle(value: string) {
    let title = value.trim();
    const markers: string[] = [];
    let taggedYear: number | null = null;
    let conflictingYears = false;
    for (;;) {
        const tag = trailingMarkers(title);
        if (tag) {
            markers.unshift(...tag.markers);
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
    const dubbed = markers.some((tag) => /^(?:DUB|DUBLAD[OA])$/.test(tag));
    const subtitled = markers.some((tag) =>
        /^(?:L|LEG|LEGENDAD[OA])$/.test(tag)
    );
    const qualities = new Set(
        markers.reduce<number[]>((all, tag) => {
            if (['4K', 'UHD', '2160P'].includes(tag)) all.push(2160);
            if (['FHD', '1080P'].includes(tag)) all.push(1080);
            if (tag === '720P') all.push(720);
            if (['480P', 'SD'].includes(tag)) all.push(480);
            return all;
        }, [])
    );
    // Unrecognized bracketed suffixes (including DVR) are identity evidence,
    // never guessed technical metadata. Explicit cuts stay separate even by TMDB.
    const editions =
        title.match(
            /\[[^\]]+\]|\([^)]*\)|\b(?:extended|director'?s cut|theatrical|unrated|remastered|final cut|special edition|ultimate edition|redux|uncut|vers[aã]o estendida|corte do diretor|edi[cç][aã]o especial)\b/gi
        ) ?? [];
    const edition = editions.map(catalogTitleKey).sort().join('|');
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
        hasLanguageMarker: dubbed || subtitled,
        hasQualityMarker: qualities.size > 0,
        quality: qualities.size === 1 ? [...qualities][0] : null,
        dynamicRange: [
            ...new Set(markers.filter((tag) => /^(?:HDR|DV)/.test(tag))),
        ].sort(),
    };
}

/** Category wording is a provider claim about an attribute, never a work key. */
export function catalogCategoryTraits(name: string) {
    const dubbed = /\bdublad[oa]s?\b/i.test(name);
    const subtitled = /\blegendad[oa]s?\b/i.test(name);
    const uhd = /\b(?:4k|uhd|2160p)\b/i.test(name);
    const fullHd = /\b(?:fhd|1080p)\b/i.test(name);
    const hd = /\b720p\b/i.test(name);
    const resolutions = [
        uhd ? 2160 : null,
        fullHd ? 1080 : null,
        hd ? 720 : null,
    ].filter((value) => value !== null);
    return {
        language:
            dubbed === subtitled
                ? ('unknown' as const)
                : dubbed
                  ? ('dubbed' as const)
                  : ('subtitled' as const),
        quality: resolutions.length === 1 ? resolutions[0] : null,
    };
}
