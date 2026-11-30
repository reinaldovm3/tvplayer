/** Presentation only: never use this result as a catalog or persistence key. */
export function splitDisplayTitle(value: string | null | undefined): {
    title: string;
    markers: string[];
} {
    const original = (value ?? '').trim();
    let title = original;
    const markers: string[] = [];
    // Bracketed HDR/DV are technical tags; bare words and [L] are ambiguous.
    const suffix =
        /\s+(\[(?:4K|2160P|1080P|720P|HDR|HDR10\+?|DV)\]|4K|2160P|1080P|720P)$/i;
    let match: RegExpExecArray | null;
    while ((match = suffix.exec(title))) {
        markers.unshift(match[1]);
        title = title.slice(0, match.index).trim();
    }
    return { title: title || original, markers };
}

/** Drop a bracketed year only when the separate year chip confirms it. */
export function displayTitle(
    value: string | null | undefined,
    year?: string | number | null
): string {
    const title = splitDisplayTitle(value).title;
    const knownYear = String(year ?? '').match(
        /^([12]\d{3})(?:$|-\d{2}-\d{2})/
    );
    const suffix = /\s+(?:\(([12]\d{3})\)|\[([12]\d{3})\])$/;
    const match = suffix.exec(title);
    return knownYear && match && (match[1] || match[2]) === knownYear[1]
        ? title.slice(0, match.index)
        : title;
}

/** Positive finite numeric metadata; missing/invalid values stay absent. */
export function positiveMetadataNumber(value: unknown): number | null {
    if (typeof value !== 'number' && typeof value !== 'string') return null;
    if (typeof value === 'string' && !/^\d+(?:\.\d+)?$/.test(value.trim()))
        return null;
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? number : null;
}
