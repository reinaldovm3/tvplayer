import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    TemplateRef,
    computed,
    effect,
    inject,
    input,
    output,
    signal,
    untracked,
    viewChild,
} from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationStart, Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { categoryDisplayLabel } from '@iptvnator/portal/shared/util';
import type { WorkspaceCategoryViewItem } from './components/workspace-context-category-view.component';
import { AdaptiveCategoryPreferencesService } from './adaptive-category-preferences.service';

export function categoryNavigationId(item: WorkspaceCategoryViewItem): string {
    return String(item.category_id ?? item.id ?? '*');
}

@Component({
    selector: 'app-adaptive-category-navigation',
    imports: [MatIcon, TranslatePipe],
    templateUrl: './adaptive-category-navigation.component.html',
    styleUrl: './adaptive-category-navigation.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdaptiveCategoryNavigationComponent {
    readonly items = input<readonly WorkspaceCategoryViewItem[]>([]);
    readonly selected = input<string | number | null>();
    readonly contextKey = input.required<string>();
    readonly ready = input(false);
    readonly live = input(false);
    readonly restoreAllowed = input(false);
    readonly categoryPicked = output<WorkspaceCategoryViewItem>();
    private readonly preferences = inject(AdaptiveCategoryPreferencesService);
    private readonly dialog = inject(MatDialog);
    private readonly body = viewChild.required<TemplateRef<unknown>>('body');
    private ref: MatDialogRef<unknown> | null = null;
    readonly opened = signal(false);
    readonly customizing = signal(false);
    readonly search = signal('');
    readonly id = categoryNavigationId;
    readonly label = (item: WorkspaceCategoryViewItem) =>
        categoryDisplayLabel(item.category_name ?? item.name ?? '');
    readonly all = computed(
        () =>
            this.items().find((item) => this.id(item) === '*') ?? {
                category_id: '*',
                labelKey: 'CINE.ALL',
            }
    );
    readonly normal = computed(() =>
        this.items().filter((item) => this.id(item) !== '*')
    );
    readonly quickIds = computed(
        () =>
            this.preferences.get(this.contextKey()).quick ??
            this.normal().slice(0, 4).map(this.id)
    );
    readonly quick = computed(() =>
        this.normal().filter((item) => this.quickIds().includes(this.id(item)))
    );
    readonly customItems = computed(() => {
        const term = this.search().trim().toLocaleLowerCase();
        return this.normal().filter((item) =>
            this.label(item).toLocaleLowerCase().includes(term)
        );
    });
    private restored = '';
    constructor() {
        inject(DestroyRef).onDestroy(() => this.close());
        inject(Router)
            .events.pipe(takeUntilDestroyed())
            .subscribe((event) => {
                if (event instanceof NavigationStart) this.close();
            });
        effect(() => {
            const key = this.contextKey();
            if (!this.ready() || !this.items().length || this.live()) return;
            const selected = String(this.selected() ?? '*');
            const last = this.preferences.get(key).last;
            if (this.restored !== key) {
                this.restored = key;
                const item = this.items().find(
                    (item) => this.id(item) === last
                );
                if (
                    this.restoreAllowed() &&
                    selected === '*' &&
                    item &&
                    last !== '*'
                ) {
                    untracked(() => this.categoryPicked.emit(item));
                    return;
                }
            }
            untracked(() => this.preferences.update(key, { last: selected }));
        });
    }
    isSelected(item: WorkspaceCategoryViewItem): boolean {
        return this.id(item) === String(this.selected() ?? '*');
    }
    pick(item: WorkspaceCategoryViewItem): void {
        // Re-clicking an active quick chip is inert; All explicitly clears scope.
        if (!this.isSelected(item)) this.categoryPicked.emit(item);
        this.close();
    }
    open(customize = false): void {
        if (this.ref) return;
        this.customizing.set(customize);
        this.search.set('');
        this.opened.set(true);
        this.ref = this.dialog.open(this.body(), {
            width: this.live() ? '380px' : '520px',
            maxWidth: 'calc(100vw - 24px)',
            maxHeight: '85vh',
            autoFocus: 'input[type="search"]',
            restoreFocus: true,
        });
        this.ref.afterClosed().subscribe(() => {
            this.ref = null;
            this.opened.set(false);
        });
    }
    close(): void {
        this.ref?.close();
    }
    toggleQuick(item: WorkspaceCategoryViewItem): void {
        const id = this.id(item),
            current = this.quickIds();
        this.preferences.update(this.contextKey(), {
            quick: current.includes(id)
                ? current.filter((value) => value !== id)
                : [...current, id],
        });
    }
}
