import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import {
    DashboardRailComponent,
    type DashboardRailCard,
} from './dashboard-rail.component';

@Component({
    selector: 'lib-dashboard-catalog-rails',
    imports: [DashboardRailComponent, TranslatePipe],
    template: `
        @if (movies().length) {
            <lib-dashboard-rail
                [label]="'HOME.PLAYLISTS.CONTENT_VOD' | translate"
                [items]="movies()"
                [totalCount]="movies().length"
                testId="dashboard-movies-rail"
                [reserveMetaLine]="true"
            />
        }
        @if (series().length) {
            <lib-dashboard-rail
                [label]="'HOME.PLAYLISTS.CONTENT_SERIES' | translate"
                [items]="series()"
                [totalCount]="series().length"
                testId="dashboard-series-rail"
                [reserveMetaLine]="true"
            />
        }
    `,
    styles: [':host { display: contents; }'],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardCatalogRailsComponent {
    readonly items = input<DashboardRailCard[]>([]);
    readonly movies = computed(() =>
        this.items().filter((item) => item.contentType === 'movie')
    );
    readonly series = computed(() =>
        this.items().filter((item) => item.contentType === 'series')
    );
}
