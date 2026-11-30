import type { CatalogIndexEvidence } from '../../catalog-index';

/** Portable, address-free projection reader. An explicit source filter is required. */
export interface CatalogQuery {
    /** Address-free original versions for the correction dialog. */
    versions?: boolean;
    providerIds?: number[];
    sourceIds: string[];
    kind: 'movie' | 'series';
    categoryId?: number;
    query?: string;
    minRating?: number | null;
    sort?:
        | 'name-asc'
        | 'name-desc'
        | 'date-asc'
        | 'date-desc'
        | 'rating-asc'
        | 'rating-desc';
    offset?: number;
    limit?: number;
    /** Versions of the work containing this ORIGINAL provider identity. */
    anchor?: { sourceId: string; providerId: number };
    versionId?: number;
}

export interface CatalogAdjustment {
    sourceId: string;
    kind: 'movie' | 'series';
    action: 'group' | 'separate' | 'reset';
    revision: number;
    versions: { providerId: number; workId: string }[];
}

export interface CatalogVersion {
    id: number;
    category_id: number;
    xtream_id: number;
    source_id: string;
    source_name: string;
    title: string;
    poster_url: string | null;
    rating: string | null;
    added: string | null;
    work_id: string;
    evidence: CatalogIndexEvidence;
}

export interface CatalogWork extends CatalogVersion {
    versionCount: number;
    /** Each tuple describes a real version; never combine separate copies. */
    traits: Pick<
        CatalogIndexEvidence,
        'language' | 'quality' | 'dynamicRange'
    >[];
}

export interface CatalogPage {
    revision: number;
    total: number;
    items: CatalogWork[];
}
