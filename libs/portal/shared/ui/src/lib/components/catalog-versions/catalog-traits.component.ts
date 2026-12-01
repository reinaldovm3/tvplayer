import { UpperCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import type {
    CatalogStreamTraits,
    CatalogWork,
} from '@iptvnator/shared/interfaces/catalog-index';

@Component({
    selector: 'app-catalog-traits',
    imports: [TranslatePipe, UpperCasePipe],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: `@for (trait of traits(); track $index) {
        <span class="catalog-trait">
            @if (showLanguage()) {
                <span>{{
                    'CATALOG_VERSIONS.' + trait.language | translate
                }}</span>
            }
            @if (streamTraits()?.quality ?? trait.quality; as quality) {
                <span>{{ quality }}p</span>
            }
            @if (streamTraits()?.audioLanguage; as language) {
                <span
                    >{{ 'EMBEDDED_MPV.PLAYER.STATS_AUDIO' | translate }}
                    {{ language | uppercase }}</span
                >
            }
            @if (streamTraits()?.videoCodec; as codec) {
                <span>{{ codec }}</span>
            }
            @for (range of trait.dynamicRange; track range) {
                <span>{{ range }}</span>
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
                display: inline-flex;
                flex-wrap: wrap;
                gap: 4px;
                overflow-wrap: anywhere;
            }
        `,
    ],
})
export class CatalogTraitsComponent {
    readonly streamTraits = input<CatalogStreamTraits>();
    readonly showLanguage = input(true);
    readonly traits = input<CatalogWork['traits']>([]);
}
