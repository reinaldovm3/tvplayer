import type {
    CatalogIndexEvidence,
    CatalogIndexInput,
} from '../../catalog-index';
import { catalogCategoryTraits, parseCatalogTitle } from './catalog-title';

function validInteger(value: unknown, min: number, max: number): number | null {
    return typeof value === 'number' &&
        Number.isSafeInteger(value) &&
        value >= min &&
        value <= max
        ? value
        : null;
}

/** Exact evidence only. Sparse/ambiguous entries remain independent. */
export function classifyCatalogEntry(
    input: CatalogIndexInput
): CatalogIndexEvidence {
    const parsed = parseCatalogTitle(input.title);
    const category = catalogCategoryTraits(input.categoryName ?? '');
    const original = parseCatalogTitle(input.originalTitle ?? '');
    const suppliedYear = validInteger(input.year, 1800, 2199);
    const years = new Set(
        [suppliedYear, parsed.year, original.year].filter(
            (year) => year !== null
        )
    );
    const year = suppliedYear ?? parsed.year ?? original.year;
    const tmdbId = validInteger(input.tmdbId, 1, Number.MAX_SAFE_INTEGER);
    const versionKey = JSON.stringify([
        input.sourceId,
        input.kind,
        input.providerId,
    ]);
    const ambiguous =
        parsed.ambiguous ||
        original.ambiguous ||
        years.size > 1 ||
        !parsed.title;
    const edition = [parsed.edition, original.edition]
        .filter(Boolean)
        .sort()
        .join('|');
    // Keep missing TMDB separate from confirmed TMDB; no transitive title bridge.
    // Missing year also remains separate from known years, even for the same ID.
    const identity = ambiguous
        ? ['single', versionKey]
        : tmdbId
          ? ['tmdb', tmdbId, year, original.title || null, edition]
          : year && (original.title || parsed.title)
            ? ['title', original.title || parsed.title, year, edition]
            : input.corroboration && parsed.title
              ? [
                    'corroborated',
                    parsed.title,
                    original.title || null,
                    edition,
                    input.corroboration,
                ]
              : ['single', versionKey];
    const rating =
        typeof input.rating === 'number' &&
        Number.isFinite(input.rating) &&
        input.rating > 0 &&
        input.rating <= 10
            ? input.rating
            : null;
    const scope = [
        input.sourceId,
        input.kind,
        parsed.title,
        year,
        tmdbId,
        original.title,
        edition,
    ];
    return {
        rating,
        ratingKey:
            !ambiguous && rating !== null
                ? JSON.stringify([...scope, 'rating', rating])
                : null,
        artworkKey:
            !ambiguous && input.artworkDigest
                ? JSON.stringify([...scope, 'artwork', input.artworkDigest])
                : null,
        titleTraits: JSON.stringify([
            parsed.language,
            parsed.quality,
            parsed.dynamicRange,
        ]),
        versionKey,
        matchKey: JSON.stringify([2, input.kind, ...identity]),
        title: parsed.title,
        originalTitle: original.title,
        year,
        tmdbId,
        edition,
        ambiguous,
        language: parsed.hasLanguageMarker
            ? parsed.language
            : category.language,
        quality: parsed.hasQualityMarker ? parsed.quality : category.quality,
        dynamicRange: parsed.dynamicRange,
    };
}
