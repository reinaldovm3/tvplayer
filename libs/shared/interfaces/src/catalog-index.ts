export { classifyCatalogEntry } from './lib/catalog-index/catalog-identity';
export {
    resolveSparseCatalogGroups,
    compatibleCatalogGroup,
    catalogOverrideGuard,
} from './lib/catalog-index/catalog-groups';
export {
    parseCatalogTitle,
    catalogDisplayTitle,
} from './lib/catalog-index/catalog-title';
export type {
    CatalogQuery,
    CatalogAdjustment,
    CatalogVersion,
    CatalogWork,
    CatalogPage,
} from './lib/catalog-index/catalog-query';

/** Portable catalog evidence. Addresses, credentials and personal data stay upstream. */
export interface CatalogIndexInput {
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
