import {
    ChangeDetectionStrategy,
    Component,
    inject,
    signal,
} from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';
import { DialogShellComponent } from '@iptvnator/ui/dialog';
import { StateViewComponent } from '@iptvnator/ui/state';
import {
    compatibleCatalogGroup,
    type CatalogAdjustment,
    type CatalogPage,
    type CatalogWork,
} from '@iptvnator/shared/interfaces/catalog-index';

export interface CatalogAdjustmentsDialogData {
    read: (query: string, offset: number) => Promise<CatalogPage | null>;
    adjust: (
        action: CatalogAdjustment['action'],
        page: CatalogPage,
        rows: CatalogWork[]
    ) => Promise<void>;
}

@Component({
    selector: 'app-catalog-adjustments-dialog',
    imports: [
        DialogShellComponent,
        StateViewComponent,
        MatButtonModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatInputModule,
        TranslatePipe,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `<app-dialog-shell
        [heading]="'CATALOG_ADJUST.heading' | translate"
        [subtitle]="'CATALOG_ADJUST.search' | translate"
        [showClose]="!busy()"
        icon="video_library"
    >
        <p>{{ 'CATALOG_ADJUST.help' | translate }}</p>
        <mat-form-field>
            <mat-label>{{ 'CATALOG_ADJUST.search' | translate }}</mat-label>
            <input
                matInput
                #search
                (keyup.enter)="load(search.value)"
                [disabled]="busy()"
            />
        </mat-form-field>
        <button mat-button (click)="load(search.value)" [disabled]="busy()">
            {{ 'CATALOG_ADJUST.search' | translate }}
        </button>
        <p aria-live="polite">
            {{
                'CATALOG_ADJUST.selected'
                    | translate: { count: selected().length }
            }}
        </p>
        @for (row of page()?.items ?? []; track row.id) {
            <mat-checkbox
                [checked]="isSelected(row)"
                [disabled]="busy() || !!pending()"
                (change)="toggle(row)"
                >{{ row.title }} · {{ row.source_name }}</mat-checkbox
            >
        }
        @if (page() && !page()!.items.length) {
            <app-state-view
                size="panel"
                variant="no-results"
                [heading]="'CATALOG_ADJUST.empty' | translate"
            />
        }
        @if (failed()) {
            <app-state-view
                size="panel"
                variant="error"
                [heading]="'CATALOG_ADJUST.error' | translate"
            />
        }
        @if (hasMore()) {
            <button
                mat-button
                [disabled]="busy() || !!pending()"
                (click)="load(search.value, true)"
            >
                {{ 'CATALOG_VERSIONS.more' | translate }}
            </button>
        }
        @if (pending()) {
            <p>{{ 'CATALOG_ADJUST.confirm_help' | translate }}</p>
            <button mat-flat-button [disabled]="busy()" (click)="apply()">
                {{ 'CATALOG_ADJUST.confirm' | translate }}
            </button>
            <button mat-button [disabled]="busy()" (click)="pending.set(null)">
                {{ 'CATALOG_VERSIONS.cancel' | translate }}
            </button>
        } @else {
            <button
                mat-button
                [disabled]="busy() || !canGroup()"
                (click)="pending.set('group')"
            >
                {{ 'CATALOG_ADJUST.group' | translate }}
            </button>
            <button
                mat-button
                [disabled]="busy() || !selected().length"
                (click)="pending.set('separate')"
            >
                {{ 'CATALOG_ADJUST.separate' | translate }}
            </button>
            <button
                mat-button
                [disabled]="busy() || !selected().length"
                (click)="pending.set('reset')"
            >
                {{ 'CATALOG_ADJUST.reset' | translate }}
            </button>
        }
        <button mat-button [disabled]="busy()" (click)="dialog.close()">
            {{ 'CATALOG_ADJUST.close' | translate }}
        </button>
    </app-dialog-shell>`,
    styles: [
        `
            :host {
                display: block;
                min-width: 0;
            }
            mat-checkbox {
                display: flex;
                overflow-wrap: anywhere;
                min-height: 48px;
            }
            button,
            input,
            mat-checkbox {
                app-region: no-drag;
            }
            mat-form-field {
                width: 100%;
            }
        `,
    ],
})
export class CatalogAdjustmentsDialogComponent {
    readonly dialog = inject(MatDialogRef<CatalogAdjustmentsDialogComponent>);
    readonly data = inject<CatalogAdjustmentsDialogData>(MAT_DIALOG_DATA);
    readonly page = signal<CatalogPage | null>(null);
    readonly selected = signal<CatalogWork[]>([]);
    readonly busy = signal(false);
    readonly failed = signal(false);
    readonly pending = signal<CatalogAdjustment['action'] | null>(null);
    private query = '';
    constructor() {
        void this.load('');
    }
    isSelected(row: CatalogWork) {
        return this.selected().some((item) => item.xtream_id === row.xtream_id);
    }
    canGroup() {
        return (
            this.selected().length > 1 &&
            compatibleCatalogGroup(this.selected().map((row) => row.evidence))
        );
    }
    hasMore() {
        const page = this.page();
        return !!page && page.items.length < page.total;
    }
    toggle(row: CatalogWork) {
        this.selected.update((rows) =>
            this.isSelected(row)
                ? rows.filter((item) => item.xtream_id !== row.xtream_id)
                : rows.length < 100
                  ? [...rows, row]
                  : rows
        );
    }
    async load(query: string, append = false) {
        if (this.busy()) return;
        this.busy.set(true);
        this.failed.set(false);
        this.pending.set(null);
        try {
            const previous = this.page();
            const next = await this.data.read(
                query,
                append ? (previous?.items.length ?? 0) : 0
            );
            if (!next || (append && next.revision !== previous?.revision)) {
                this.selected.set([]);
                this.page.set(null);
                this.failed.set(true);
                return;
            }
            if (!append) this.selected.set([]);
            this.query = query;
            this.page.set(
                append && previous
                    ? { ...next, items: [...previous.items, ...next.items] }
                    : next
            );
        } catch {
            this.failed.set(true);
        } finally {
            this.busy.set(false);
        }
    }
    async apply() {
        const action = this.pending(),
            page = this.page();
        if (!action || !page || this.busy()) return;
        this.busy.set(true);
        this.dialog.disableClose = true;
        this.failed.set(false);
        try {
            await this.data.adjust(action, page, this.selected());
            this.selected.set([]);
            this.pending.set(null);
        } catch {
            this.failed.set(true);
            return;
        } finally {
            this.dialog.disableClose = false;
            this.busy.set(false);
        }
        await this.load(this.query);
    }
}
