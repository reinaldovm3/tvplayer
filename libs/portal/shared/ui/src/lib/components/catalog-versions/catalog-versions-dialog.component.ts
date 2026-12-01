import {
    ChangeDetectionStrategy,
    Component,
    inject,
    signal,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { TranslatePipe } from '@ngx-translate/core';
import { DialogShellComponent } from '@iptvnator/ui/dialog';
import { StateViewComponent } from '@iptvnator/ui/state';
import { catalogDisplayTitle } from '@iptvnator/shared/interfaces/catalog-index';
import type {
    CatalogPage,
    CatalogStreamTraits,
    CatalogWork,
} from '@iptvnator/shared/interfaces/catalog-index';
import { CatalogTraitsComponent } from './catalog-traits.component';

type DialogVersion = CatalogWork & { streamTraits?: CatalogStreamTraits };
type DialogPage = Omit<CatalogPage, 'items'> & { items: DialogVersion[] };

export interface CatalogVersionsDialogData {
    initial: DialogPage;
    read: (offset: number) => Promise<DialogPage | null>;
}

@Component({
    selector: 'app-catalog-versions-dialog',
    imports: [
        DialogShellComponent,
        MatButtonModule,
        TranslatePipe,
        CatalogTraitsComponent,
        StateViewComponent,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `<app-dialog-shell
        [heading]="'CATALOG_VERSIONS.heading' | translate"
        [subtitle]="workTitle"
        icon="video_library"
    >
        @if (hasDynamicRange()) {
            <p>{{ 'CATALOG_VERSIONS.claims' | translate }}</p>
        }
        @for (language of languages; track language) {
            @if (hasLanguage(language)) {
                <h3>{{ 'CATALOG_VERSIONS.group_' + language | translate }}</h3>
                @for (row of rows(); track row.id) {
                    @if (row.evidence.language === language) {
                        <button
                            mat-button
                            class="version"
                            (click)="dialog.close(row)"
                            [disabled]="busy()"
                        >
                            <app-catalog-traits
                                [traits]="[row.evidence]"
                                [showLanguage]="false"
                                [streamTraits]="row.streamTraits"
                            />
                            <span
                                >{{ row.source_name }} · #{{
                                    rows().indexOf(row) + 1
                                }}</span
                            >
                            <span class="raw-title" [title]="row.title">{{
                                displayTitle(row.title)
                            }}</span>
                        </button>
                    }
                }
            }
        }
        @if (failed()) {
            <app-state-view
                variant="error"
                size="panel"
                [heading]="'CATALOG_VERSIONS.unavailable' | translate"
            />
        }
        @if (hasMore() || failed()) {
            <button mat-button (click)="load()" [disabled]="busy()">
                {{ 'CATALOG_VERSIONS.more' | translate }}
            </button>
        }
        <button mat-button (click)="dialog.close()">
            {{ 'CATALOG_VERSIONS.cancel' | translate }}
        </button>
    </app-dialog-shell>`,
    styles: [
        `
            :host {
                display: block;
                min-width: 0;
            }
            h3 {
                font-size: 14px;
                color: var(--app-selection-text-color);
            }
            .version {
                border-radius: 8px;
                display: flex;
                width: 100%;
                min-height: 72px;
                height: auto;
                text-align: start;
                padding: 12px;
                justify-content: flex-start;
                border-bottom: 1px solid var(--app-widget-border);
            }
            .version span {
                display: block;
                white-space: normal;
                overflow-wrap: anywhere;
            }
            .version:focus-visible {
                outline: 2px solid var(--app-focus-ring);
                outline-offset: -2px;
            }
            .raw-title {
                color: var(--app-muted-color);
                font-size: 12px;
            }
            button {
                app-region: no-drag;
            }
        `,
    ],
})
export class CatalogVersionsDialogComponent {
    readonly displayTitle = catalogDisplayTitle;
    readonly dialog = inject(
        MatDialogRef<CatalogVersionsDialogComponent, CatalogWork>
    );
    readonly data = inject<CatalogVersionsDialogData>(MAT_DIALOG_DATA);
    readonly workTitle = catalogDisplayTitle(
        this.data.initial.items[0]?.title ?? ''
    );
    hasDynamicRange() {
        return this.rows().some((row) => row.evidence.dynamicRange.length > 0);
    }
    readonly languages = ['dubbed', 'subtitled', 'unknown'] as const;
    readonly rows = signal<DialogVersion[]>([]);
    readonly busy = signal(false);
    readonly failed = signal(false);
    readonly hasMore = signal(true);
    private revision: number | null = null;
    constructor() {
        this.revision = this.data.initial.revision;
        this.rows.set(this.data.initial.items);
        this.hasMore.set(this.rows().length < this.data.initial.total);
    }
    hasLanguage(language: string) {
        return this.rows().some((row) => row.evidence.language === language);
    }
    async load() {
        if (this.busy()) return;
        this.busy.set(true);
        this.failed.set(false);
        try {
            const page = await this.data.read(this.rows().length);
            if (
                !page ||
                (this.revision !== null && page.revision !== this.revision)
            ) {
                this.dialog.close();
                return;
            }
            this.revision = page.revision;
            this.rows.update((rows) => [...rows, ...page.items]);
            this.hasMore.set(this.rows().length < page.total);
        } catch {
            this.failed.set(true);
        } finally {
            this.busy.set(false);
        }
    }
}
