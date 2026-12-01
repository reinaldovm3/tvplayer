export { classifyCatalogEntry } from './lib/catalog-index/catalog-identity';
export { resolveSparseCatalogGroups } from './lib/catalog-index/catalog-groups';
export {
    unifyCatalogEpisodes,
    matchCatalogEpisodeVersion,
    catalogResumeCompatible,
    CATALOG_RESUME_DURATION_TOLERANCE,
} from './lib/catalog-index/catalog-episodes';
export type {
    CatalogEpisodeOption,
    CatalogEpisodeTraits,
    CatalogSeriesVariant,
    CatalogUnifiedEpisodes,
} from './lib/catalog-index/catalog-episodes';
export {
    parseCatalogTitle,
    catalogDisplayTitle,
} from './lib/catalog-index/catalog-title';
export type {
    CatalogQuery,
    CatalogVersion,
    CatalogWork,
    CatalogPage,
} from './lib/catalog-index/catalog-query';

/** Portable catalog evidence. Addresses, credentials and personal data stay upstream. */
export interface CatalogIndexInput {
    categoryName?: string | null;
    artworkDigest?: string;
    rating?: number | null;
    /** Opaque digest of convergent artwork/rating evidence, supplied by the adapter. */
    corroboration?: string;
    sourceId: string;
    providerId: number;
    kind: 'movie' | 'series';
    title: string;
    originalTitle?: string | null;
    tmdbId?: number | null;
    year?: number | null;
}

export interface CatalogIndexEvidence {
    rating?: number | null;
    ratingKey?: string | null;
    artworkKey?: string | null;
    titleTraits?: string;
    versionKey: string;
    matchKey: string;
    title: string;
    originalTitle: string;
    year: number | null;
    tmdbId: number | null;
    edition: string;
    ambiguous: boolean;
    language: 'dubbed' | 'subtitled' | 'unknown';
    quality: number | null;
    /** Source claims only; these never prove decoding/playback support. */
    dynamicRange: readonly string[];
}

export type CatalogIndexClassifier = (
    input: CatalogIndexInput
) => CatalogIndexEvidence;

/** Optional display evidence from details already loaded for a specific stream. */
export interface CatalogStreamTraits {
    quality: number | null;
    audioLanguage: string | null;
    videoCodec: string | null;
}
