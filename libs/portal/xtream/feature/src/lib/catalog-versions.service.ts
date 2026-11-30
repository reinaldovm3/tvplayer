import {
    Injectable,
    Injector,
    computed,
    effect,
    inject,
    signal,
    untracked,
} from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { CatalogReaderService, ParentalLockService } from '@iptvnator/services';
import { CatalogVersionsDialogComponent } from '@iptvnator/portal/shared/ui';
import { XtreamStore } from '@iptvnator/portal/xtream/data-access';
import {
    CatalogAdjustmentsDialogComponent,
    type CatalogAdjustmentsDialogData,
} from './catalog-adjustments-dialog.component';
import {
    catalogDisplayTitle,
    type CatalogQuery,
    type CatalogWork,
} from '@iptvnator/shared/interfaces/catalog-index';

/** Screen-session orchestration. Personal identities and progress remain provider-owned. */
@Injectable()
export class CatalogVersionsService {
    readonly reader = inject(CatalogReaderService);
    private readonly store = inject(XtreamStore);
    private readonly parental = inject(ParentalLockService);
    private readonly dialogs = inject(MatDialog);
    private readonly router = inject(Router);
    readonly pendingPlay = signal<CatalogWork | null>(null);
    private readonly busy = signal(false);
    readonly owner = computed(() => [
        this.store.currentPlaylist(),
        this.parental.version(),
        this.parental.active(),
        this.parental.withholdsEverything?.(),
        this.store.vodCategories(),
        this.store.serialCategories(),
        this.store.vodStreams?.(),
        this.store.serialStreams?.(),
    ]);
    constructor() {
        this.router.events?.pipe(takeUntilDestroyed()).subscribe((event) => {
            const row = this.pendingPlay();
            if (
                row &&
                event instanceof NavigationStart &&
                !event.url.endsWith(`/vod/${row.category_id}/${row.xtream_id}`)
            )
                this.pendingPlay.set(null);
        });
    }

    async choose(
        kind: 'movie' | 'series',
        providerId: number
    ): Promise<{ handled: boolean; row?: CatalogWork }> {
        if (!this.reader.available) return { handled: false };
        if (this.busy()) return { handled: true };
        const sourceId = this.store.currentPlaylist()?.id;
        if (!sourceId) return { handled: true };
        const owner = this.owner();
        const query: CatalogQuery = {
            sourceIds: [sourceId],
            kind,
            anchor: { sourceId, providerId },
            limit: 100,
        };
        this.busy.set(true);
        try {
            const first = await this.reader.read(query);
            if (owner !== this.owner()) return { handled: true };
            if (first === null) return { handled: false };
            let row = first.total === 1 ? first.items[0] : undefined;
            if (first.total > 1) {
                const ref = this.dialogs.open(CatalogVersionsDialogComponent, {
                    width: '620px',
                    maxWidth: 'calc(100vw - 24px)',
                    maxHeight: '90dvh',
                    autoFocus: 'first-tabbable',
                    restoreFocus: true,
                    data: {
                        initial: first,
                        read: (offset: number) =>
                            this.reader.read({ ...query, offset }),
                    },
                });
                // Relock, source replacement, refresh and visibility changes retire the whole dialog.
                const watcher = effect(
                    () => {
                        if (this.owner() !== owner)
                            untracked(() => ref.close());
                    },
                    { injector: this.injector }
                );
                try {
                    row = await firstValueFrom(ref.afterClosed());
                } finally {
                    watcher.destroy();
                }
            }
            if (!row || owner !== this.owner()) return { handled: true };
            // Recheck the selected ORIGINAL identity and membership after waiting in the modal.
            const fresh = await this.reader.read({
                ...query,
                anchor: { sourceId: row.source_id, providerId: row.xtream_id },
                versionId: row.id,
                offset: 0,
                limit: 1,
            });
            if (
                !fresh ||
                !fresh.items.length ||
                fresh.items[0].work_id !== row.work_id ||
                owner !== this.owner()
            )
                return { handled: true };
            return { handled: true, row: fresh.items[0] };
        } catch {
            return { handled: true };
        } finally {
            this.busy.set(false);
        }
    }

    private readonly injector = inject(Injector);
    async manage(kind: 'movie' | 'series') {
        const sourceId = this.store.currentPlaylist()?.id;
        if (!sourceId || !this.reader.canAdjust) return;
        const owner = this.owner();
        const data: CatalogAdjustmentsDialogData = {
            read: (query, offset) =>
                owner === this.owner()
                    ? this.reader.read({
                          sourceIds: [sourceId],
                          kind,
                          versions: true,
                          query,
                          offset,
                          limit: 48,
                          sort: 'name-asc',
                      })
                    : Promise.resolve(null),
            adjust: async (action, page, rows) => {
                if (owner !== this.owner())
                    throw new Error('Catalog scope changed');
                await this.reader.adjust({
                    sourceId,
                    kind,
                    action,
                    revision: page.revision,
                    versions: rows.map((row) => ({
                        providerId: row.xtream_id,
                        workId: row.work_id,
                    })),
                });
            },
        };
        const ref = this.dialogs.open(CatalogAdjustmentsDialogComponent, {
            width: '680px',
            maxWidth: 'calc(100vw - 24px)',
            maxHeight: '90dvh',
            autoFocus: 'first-tabbable',
            restoreFocus: true,
            data,
        });
        const watcher = effect(
            () => {
                if (this.owner() !== owner) untracked(() => ref.close());
            },
            { injector: this.injector }
        );
        try {
            await firstValueFrom(ref.afterClosed());
        } finally {
            watcher.destroy();
        }
    }
    async validate(row: CatalogWork) {
        const owner = this.owner();
        if (this.store.currentPlaylist()?.id !== row.source_id) return false;
        const page = await this.reader.read({
            sourceIds: [row.source_id],
            kind: 'movie',
            anchor: { sourceId: row.source_id, providerId: row.xtream_id },
            versionId: row.id,
            limit: 1,
        });
        return (
            owner === this.owner() && page?.items[0]?.work_id === row.work_id
        );
    }
    async open(row: CatalogWork, kind: 'movie' | 'series', play = false) {
        if (play) this.pendingPlay.set(row);
        const navigated = await this.router.navigate([
            '/workspace/xtreams',
            row.source_id,
            kind === 'movie' ? 'vod' : 'series',
            row.category_id,
            row.xtream_id,
        ]);
        if (!navigated && this.pendingPlay() === row)
            this.pendingPlay.set(null);
        return navigated;
    }
    card(row: CatalogWork): Record<string, unknown> {
        return {
            ...row,
            catalog_title: catalogDisplayTitle(row.title),
            catalog_traits: [...row.traits].sort(
                (a, b) =>
                    ['dubbed', 'subtitled', 'unknown'].indexOf(a.language) -
                        ['dubbed', 'subtitled', 'unknown'].indexOf(
                            b.language
                        ) || (b.quality || 0) - (a.quality || 0)
            ),
        };
    }
}
