import {
    ChangeDetectionStrategy,
    Component,
    inject,
    input,
} from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import {
    IsActiveMatchOptions,
    Router,
    RouterLink,
    NavigationEnd,
} from '@angular/router';
import {
    PortalRailLink,
    PortalRailSection,
} from '@iptvnator/portal/shared/util';
import { WorkspaceNavigationIconComponent } from '../workspace-navigation-icon.component';

@Component({
    selector: 'app-workspace-shell-rail-links',
    imports: [
        MatIcon,
        MatTooltip,
        RouterLink,
        WorkspaceNavigationIconComponent,
    ],
    templateUrl: './workspace-shell-rail-links.component.html',
    styleUrl: './workspace-shell-rail-links.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceShellRailLinksComponent {
    private readonly router = inject(Router);
    private readonly navigation = toSignal(
        this.router.events.pipe(
            filter((event) => event instanceof NavigationEnd)
        ),
        { initialValue: null }
    );

    readonly links = input<PortalRailLink[]>([]);
    readonly showLabels = input(false);
    readonly selectedSection = input<
        PortalRailSection | string | null | undefined
    >(null);
    readonly activeClass = input<'active' | 'is-active'>('is-active');

    resolveIcon(link: PortalRailLink): string {
        const normalizedPath = link.path
            .map((segment) => String(segment))
            .join('/');
        if (normalizedPath.includes('/workspace/sources')) {
            return 'playlist_play';
        }

        return link.icon;
    }

    isActive(link: PortalRailLink): boolean {
        this.navigation();
        const selectedSection = this.selectedSection();
        const path = link.path.join('/');
        if (
            path === '/workspace/discover' &&
            /^\/workspace\/(xtreams|stalker)\/[^/]+\/discover(?:[/?#]|$)/.test(
                this.router.url
            )
        )
            return true;
        if (selectedSection && path.startsWith('/workspace/library/')) {
            const sections: Record<string, string[]> = {
                live: ['live', 'itv', 'radio', 'all', 'groups'],
                movie: ['vod'],
                series: ['series'],
            };
            return (
                sections[path.split('/').slice(-1)[0] ?? '']?.includes(
                    selectedSection
                ) ?? false
            );
        }
        if (selectedSection && link.section) {
            return selectedSection === link.section;
        }

        const commands = link.path.map((segment) => String(segment));
        const tree = this.router.createUrlTree(commands);
        const matchOptions: IsActiveMatchOptions = {
            paths: link.exact ? 'exact' : 'subset',
            queryParams: 'ignored',
            fragment: 'ignored',
            matrixParams: 'ignored',
        };
        return this.router.isActive(tree, matchOptions);
    }
}
