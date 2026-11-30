import {
    DestroyRef,
    Injectable,
    computed,
    effect,
    inject,
    signal,
    untracked,
} from '@angular/core';
import { XtreamStore } from '@iptvnator/portal/xtream/data-access';
import type {
    CatalogPage,
    CatalogQuery,
} from '@iptvnator/shared/interfaces/catalog-index';
import { CatalogVersionsService } from './catalog-versions.service';

@Injectable()
export class CatalogBrowseService {
    private readonly store = inject(XtreamStore);
    private readonly versions = inject(CatalogVersionsService);
    private readonly destroy = inject(DestroyRef);
    private generation = 0;
    private timer?: ReturnType<typeof setTimeout>;
    private readonly result = signal<{
        key: object;
        page: CatalogPage | null;
    } | null>(null);
    private readonly pendingKey = signal<object | null>(null);
    private readonly refreshVersion = signal(0);
    private readonly savedWindows = new Map<string, number>();
    readonly appendError = signal(false);
    private readonly request = computed<CatalogQuery | null>(() => {
        const sourceId = this.store.currentPlaylist()?.id;
        const type = this.store.selectedContentType();
        if (
            !sourceId ||
            !this.versions.reader.available ||
            !['vod', 'series'].includes(type) ||
            this.store.watchStateFilter() ||
            this.store.categorySearchTerm().trim()
        )
            return null;
        return {
            sourceIds: [sourceId],
            kind: type === 'vod' ? 'movie' : 'series',
            categoryId: this.store.selectedCategoryId() || undefined,
            query: this.store.categorySearchTerm(),
            sort: this.store.contentSortMode(),
            minRating: this.store.minRating(),
            limit: 48,
        };
    });
    private readonly key = computed(() => ({
        request: this.request(),
        owner: this.versions.owner(),
        refresh: this.refreshVersion(),
    }));
    readonly page = computed(() =>
        this.result()?.key === this.key() ? this.result()?.page : null
    );
    readonly active = computed(() => !!this.page());
    readonly items = computed(
        () => this.page()?.items.map((row) => this.versions.card(row)) ?? []
    );
    readonly loading = computed(() => !!this.request() && !this.resultForKey());
    readonly appending = computed(
        () => this.active() && this.pendingKey() === this.key()
    );
    readonly hasMore = computed(
        () => (this.page()?.items.length ?? 0) < (this.page()?.total ?? 0)
    );
    private resultForKey() {
        return this.result()?.key === this.key();
    }

    constructor() {
        effect(() => {
            const key = this.key();
            const request = this.request();
            untracked(() => {
                clearTimeout(this.timer);
                const generation = ++this.generation;
                this.appendError.set(false);
                if (request) void this.fetch(request, key, generation, false);
            });
        });
        this.destroy.onDestroy(() => {
            ++this.generation;
            clearTimeout(this.timer);
        });
    }
    loadMore() {
        const request = this.request();
        if (request && this.hasMore() && !this.appending())
            void this.fetch(
                { ...request, offset: this.page()?.items.length },
                this.key(),
                this.generation,
                true
            );
    }
    refresh() {
        this.refreshVersion.update((value) => value + 1);
    }
    saveWindow() {
        const request = this.request(),
            page = this.page();
        if (!request || !page) return;
        const key = JSON.stringify(request);
        this.savedWindows.delete(key);
        this.savedWindows.set(key, page.items.length);
        if (this.savedWindows.size > 8)
            this.savedWindows.delete(
                this.savedWindows.keys().next().value as string
            );
    }
    private async fetch(
        request: CatalogQuery,
        key: object,
        generation: number,
        append: boolean
    ) {
        this.pendingKey.set(key);
        this.appendError.set(false);
        try {
            let page = await this.versions.reader.read(request);
            if (generation !== this.generation || key !== this.key()) return;
            const savedCount =
                this.savedWindows.get(
                    JSON.stringify({ ...request, offset: undefined })
                ) ?? 0;
            while (
                !append &&
                page &&
                page.items.length < Math.min(savedCount, page.total)
            ) {
                const next = await this.versions.reader.read({
                    ...request,
                    offset: page.items.length,
                });
                if (generation !== this.generation || key !== this.key())
                    return;
                if (!next || next.revision !== page.revision) {
                    page = null;
                    break;
                }
                if (!next.items.length) break;
                page = { ...next, items: [...page.items, ...next.items] };
            }
            const previous = this.page();
            if (
                append &&
                page &&
                previous &&
                page.revision !== previous.revision
            ) {
                await this.fetch(
                    { ...request, offset: 0 },
                    key,
                    generation,
                    false
                );
                return;
            }
            this.result.set({
                key,
                page:
                    page && append && previous
                        ? { ...page, items: [...previous.items, ...page.items] }
                        : page,
            });
            if (!page)
                this.timer = setTimeout(() => {
                    if (generation === this.generation)
                        void this.fetch(
                            { ...request, offset: 0 },
                            key,
                            generation,
                            false
                        );
                }, 3000);
        } catch {
            if (generation === this.generation && key === this.key()) {
                if (append) this.appendError.set(true);
                else this.result.set({ key, page: null });
            }
        } finally {
            if (generation === this.generation) this.pendingKey.set(null);
        }
    }
}
