import {
    Provider,
    Injectable,
    Injector,
    computed,
    inject,
} from '@angular/core';
import { CatalogBrowseService } from './catalog-browse.service';
import { CatalogVersionsService } from './catalog-versions.service';
import type { CatalogWork } from '@iptvnator/shared/interfaces/catalog-index';
import {
    PortalCatalogFacade,
    PortalCatalogItemProgress,
    PortalCatalogPlaylistMeta,
    PortalCatalogSortMode,
    PortalWatchStateFilter,
    PORTAL_CATALOG_FACADE,
    resolvePortalSeriesWatchState,
    watchStateFromProgressPercent,
} from '@iptvnator/portal/shared/util';
import { createLogger } from '@iptvnator/portal/shared/util/logger';
import { XtreamStore } from '@iptvnator/portal/xtream/data-access';

const SORT_STORAGE_KEY = 'xtream-category-sort-mode';

const isValidSortMode = (mode: string | null): mode is PortalCatalogSortMode =>
    mode === 'date-desc' ||
    mode === 'date-asc' ||
    mode === 'name-asc' ||
    mode === 'name-desc' ||
    mode === 'rating-desc' ||
    mode === 'rating-asc';

const isRatingSortMode = (mode: PortalCatalogSortMode): boolean =>
    mode === 'rating-desc' || mode === 'rating-asc';

@Injectable()
export class XtreamCatalogFacadeService implements PortalCatalogFacade<
    Record<string, unknown>,
    Record<string, unknown>,
    unknown
> {
    private readonly xtreamStore = inject(XtreamStore);
    private readonly browse = inject(CatalogBrowseService, { optional: true });
    private readonly injector = inject(Injector);
    private readonly logger = createLogger('XtreamCatalogFacade');
    readonly canAdjustGrouping = computed(
        () =>
            !!this.browse?.active() &&
            this.injector.get(CatalogVersionsService).reader.canAdjust
    );
    async adjustGrouping() {
        await this.injector
            .get(CatalogVersionsService)
            .manage(this.contentType() === 'series' ? 'series' : 'movie');
        this.browse?.refresh();
    }

    readonly provider = 'xtream' as const;
    readonly contentType = this.xtreamStore.selectedContentType;
    readonly selectedCategory = this.xtreamStore.getSelectedCategory;
    readonly paginatedContent = computed(() =>
        this.browse?.active()
            ? this.browse.items()
            : this.xtreamStore.getPaginatedContent()
    );
    readonly selectedItem = this.xtreamStore.selectedItem;
    readonly hasMore = computed(() =>
        this.browse?.active()
            ? this.browse.hasMore()
            : this.xtreamStore.hasMoreContent()
    );
    /** Grouped pages expose asynchronous append state; legacy slices stay synchronous. */
    readonly isAppending = computed(() => this.browse?.appending() ?? false);
    readonly appendError = computed(() => this.browse?.appendError() ?? false);
    readonly isPaginatedContentLoading = computed(
        () =>
            (this.browse?.loading() ?? false) ||
            this.xtreamStore.isPaginatedContentLoading()
    );
    readonly selectedCategoryTitle = computed(() => {
        if (!this.xtreamStore.selectedCategoryId()) {
            return null;
        }
        const category = this.selectedCategory();
        return String(
            category?.['name'] ??
                category?.['title'] ??
                category?.['category_name'] ??
                ''
        );
    });
    readonly categoryItemCount = computed(() =>
        this.browse?.active()
            ? (this.browse.page()?.total ?? 0)
            : this.xtreamStore.selectItemsFromSelectedCategory().length
    );
    readonly contentSortMode = computed<PortalCatalogSortMode>(() => {
        const mode = this.xtreamStore.contentSortMode();

        return !this.supportsRatingSort && isRatingSortMode(mode)
            ? 'date-desc'
            : mode;
    });
    get supportsRatingSort(): boolean {
        const type = this.contentType();
        return type === 'vod' || type === 'series';
    }
    get supportsWatchStateFilter(): boolean {
        return this.contentType() === 'vod';
    }
    readonly watchStateFilter = computed<PortalWatchStateFilter>(() =>
        this.supportsWatchStateFilter
            ? this.xtreamStore.watchStateFilter()
            : null
    );
    readonly watchFilterLoadState = computed(() => {
        if (
            !this.supportsWatchStateFilter ||
            !this.xtreamStore.currentPlaylist()?.id ||
            this.xtreamStore.positionsPlaylistId() !==
                this.xtreamStore.currentPlaylist()?.id
        )
            return 'idle';
        return this.xtreamStore.positionsLoadState();
    });

    readonly minRating = computed(() =>
        this.supportsRatingSort ? this.xtreamStore.minRating() : null
    );
    readonly playlist = computed<PortalCatalogPlaylistMeta | null>(() => {
        const playlist = this.xtreamStore.currentPlaylist();
        if (!playlist) {
            return null;
        }

        return {
            id: String(playlist.id),
            title: playlist.name ?? playlist.title ?? 'Xtream',
        };
    });

    initialize(categoryId?: string | null): void {
        this.browse?.refresh();
        const savedSortMode = localStorage.getItem(SORT_STORAGE_KEY);
        if (isValidSortMode(savedSortMode)) {
            this.setContentSortMode(savedSortMode);
        }

        // Every genuine catalog entry (including Back from inline playback)
        // refreshes persisted progress. Filtering and append remain memory-only.
        this.refreshPositions();

        this.clearSelectedItem();

        if (categoryId) {
            this.xtreamStore.setSelectedCategory(Number(categoryId));
        } else {
            this.xtreamStore.setSelectedCategory(null);
        }
    }

    clearSelectedItem(): void {
        this.xtreamStore.setSelectedItem(null);
    }

    setSearchQuery(query: string): void {
        this.xtreamStore.setCategorySearchTerm(query);
    }

    loadMore(): void {
        if (this.browse?.active()) this.browse.loadMore();
        else this.xtreamStore.loadMoreContent();
    }

    retryAppend(): void {
        this.browse?.loadMore();
    }

    saveScrollPosition(scrollTop: number): void {
        this.browse?.saveWindow();
        this.xtreamStore.saveCatalogScrollState(scrollTop);
    }

    consumeSavedScrollPosition(): number | null {
        return this.xtreamStore.consumeCatalogScrollState();
    }

    setContentSortMode(mode: PortalCatalogSortMode): void {
        if (!this.supportsRatingSort && isRatingSortMode(mode)) {
            return;
        }

        this.xtreamStore.setContentSortMode(mode);
        localStorage.setItem(SORT_STORAGE_KEY, mode);
    }

    setMinRating(value: number | null): void {
        if (!this.supportsRatingSort) {
            return;
        }

        this.xtreamStore.setMinRating(value);
    }

    setWatchStateFilter(value: PortalWatchStateFilter): void {
        if (this.supportsWatchStateFilter)
            this.xtreamStore.setWatchStateFilter(value);
    }

    retryWatchFilterPositions(): void {
        if (this.supportsWatchStateFilter) this.refreshPositions();
    }

    private refreshPositions(): void {
        const playlistId = this.xtreamStore.currentPlaylist()?.id;
        if (!playlistId) return;
        void this.xtreamStore.loadAllPositions(playlistId).catch((error) => {
            this.logger.warn(
                'Failed to load catalog playback positions',
                error
            );
        });
    }

    selectItem(item: Record<string, unknown>): string[] | null {
        if (item['work_id'] && this.contentType() === 'series') {
            const versions = this.injector.get(CatalogVersionsService);
            void versions
                .choose('series', Number(item['xtream_id']))
                .then((choice) => {
                    if (choice.row) void versions.open(choice.row, 'series');
                    else if (!choice.handled)
                        void versions.open(
                            item as unknown as CatalogWork,
                            'series'
                        );
                });
            return null;
        }
        const xtreamId = item['xtream_id'];
        if (xtreamId === undefined || xtreamId === null) {
            return null;
        }

        const selectedCategoryId = this.xtreamStore.selectedCategoryId();
        if (selectedCategoryId !== null && selectedCategoryId !== undefined) {
            return [String(xtreamId)];
        }

        const categoryId = item['category_id'];
        if (categoryId === undefined || categoryId === null) {
            return null;
        }

        return [String(categoryId), String(xtreamId)];
    }

    getItemProgress(item: Record<string, unknown>): PortalCatalogItemProgress {
        // A work card cannot imply another version's progress before mission 3.
        if (item['work_id']) return {};
        const isSeries = this.contentType() === 'series';
        const itemId = Number(
            item['xtream_id'] ?? item['series_id'] ?? item['stream_id']
        );
        if (Number.isNaN(itemId)) {
            return {};
        }

        if (isSeries) {
            return {
                watchState: resolvePortalSeriesWatchState(
                    this.xtreamStore.hasSeriesProgress(itemId)
                ),
            };
        }

        const progress = this.xtreamStore.getProgressPercent(itemId, 'vod');
        return {
            progress,
            watchState: watchStateFromProgressPercent(progress),
        };
    }
}

export function provideXtreamCatalogFacade(): Provider[] {
    return [
        CatalogBrowseService,
        XtreamCatalogFacadeService,
        {
            provide: PORTAL_CATALOG_FACADE,
            useExisting: XtreamCatalogFacadeService,
        },
    ];
}
