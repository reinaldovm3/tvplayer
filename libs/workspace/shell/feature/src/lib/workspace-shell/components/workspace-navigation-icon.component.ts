import {
    ChangeDetectionStrategy,
    Component,
    computed,
    input,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { APP_ICONS } from '@iptvnator/ui/components/app-icons';

// Native SVG primitives keep the rail's existing icon semantics and currentColor.
// No extra icon font or dependency. Provider context links retain Material Icons.
const PATHS: Record<string, string[]> = {
    explore: ['M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0', 'm16 8-3 5-5 3 3-5z'],
    download: ['M12 3v12', 'm7 10 5 5 5-5', 'M4 17v4h16v-4'],
    new_releases: [
        'M4 5h16v16H4z',
        'M8 2v6M16 2v6M4 11h16',
        'M12 14v4M10 16h4',
    ],
    dashboard: ['M3 10 12 3 21 10', 'M5 9v12h5v-7h4v7h5V9'],
    live_tv: ['M4 7h16v14H4z', 'm8 3 4 4 4-4', 'm10 11 5 3-5 3z'],
    movie: ['M4 3h16v18H4z', 'M8 3v18M16 3v18M4 8h4m8 0h4M4 16h4m8 0h4'],
    tv: ['M4 8h16v13H4z', 'M7 5h10M9 2h6'],
    [APP_ICONS.favorite]: [
        'M12 21 3.7 12.7a5.2 5.2 0 0 1 7.3-7.3l1 1 1-1a5.2 5.2 0 0 1 7.3 7.3Z',
    ],
    playlist_play: ['M4 5h16M4 10h16M4 15h8', 'm16 14 5 3-5 3z'],
    search: ['M16 16 21 21', 'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'],
    history: ['M3 11a9 9 0 1 1 2.6 7.4', 'M3 4v7h7', 'M12 7v5l3 2'],
    settings: [
        'm9 3-1 3-3 1-2 5 2 5 3 1 1 3h6l1-3 3-1 2-5-2-5-3-1-1-3z',
        'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    ],
};

@Component({
    selector: 'app-workspace-navigation-icon',
    imports: [MatIcon],
    template: `
        @if (paths().length) {
            <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
                focusable="false"
            >
                @for (path of paths(); track $index) {
                    <path [attr.d]="path" />
                }
            </svg>
        } @else {
            <mat-icon aria-hidden="true">{{ name() }}</mat-icon>
        }
    `,
    styles: `
        :host {
            display: inline-flex;
            width: 20px;
            height: 20px;
            flex-shrink: 0;
        }
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceNavigationIconComponent {
    readonly name = input.required<string>();
    readonly paths = computed(() => PATHS[this.name()] ?? []);
}
