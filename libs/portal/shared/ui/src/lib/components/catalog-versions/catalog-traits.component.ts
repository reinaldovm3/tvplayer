import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import type { CatalogWork } from '@iptvnator/shared/interfaces/catalog-index';

@Component({
    selector: 'app-catalog-traits',
    imports: [TranslatePipe],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `@for (trait of traits(); track $index) {
        <span class="catalog-trait">
            @if (showLanguage()) {
                {{ 'CATALOG_VERSIONS.' + trait.language | translate }}
            }
            @if (trait.quality) {
                · {{ trait.quality }}p
            }
            @for (range of trait.dynamicRange; track range) {
                · {{ range }}
            }
        </span>
    }`,
    styles: [
        `
            :host {
                display: flex;
                flex-wrap: wrap;
                gap: 4px;
                color: var(--app-muted-color);
                font-size: 12px;
            }
            .catalog-trait {
                overflow-wrap: anywhere;
            }
        `,
    ],
})
export class CatalogTraitsComponent {
    readonly showLanguage = input(true);
    readonly traits = input<CatalogWork['traits']>([]);
}
