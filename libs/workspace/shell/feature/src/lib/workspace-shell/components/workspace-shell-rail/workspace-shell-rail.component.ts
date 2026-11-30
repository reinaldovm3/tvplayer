import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
    input,
} from '@angular/core';
import { WorkspaceRailPreferencesService } from '../../services/workspace-rail-preferences.service';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import {
    PortalRailLink,
    PortalRailSection,
} from '@iptvnator/portal/shared/util';
import {
    type ServerConnectionState,
    ServerStorageStatusService,
} from '@iptvnator/services';
import { WorkspaceShellRailLinksComponent } from '../workspace-shell-rail-links/workspace-shell-rail-links.component';
import { WorkspaceNavigationIconComponent } from '../workspace-navigation-icon.component';

@Component({
    selector: 'app-workspace-shell-rail',
    imports: [
        MatIcon,
        MatTooltip,
        RouterLink,
        TranslatePipe,
        WorkspaceShellRailLinksComponent,
        WorkspaceNavigationIconComponent,
    ],
    templateUrl: './workspace-shell-rail.component.html',
    styleUrl: './workspace-shell-rail.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceShellRailComponent {
    readonly railPreferences = inject(WorkspaceRailPreferencesService);
    readonly isMacOS = input(false);
    readonly workspaceLinks = input<PortalRailLink[]>([]);
    readonly primaryContextLinks = input<PortalRailLink[]>([]);
    readonly secondaryContextLinks = input<PortalRailLink[]>([]);
    readonly selectedSection = input<
        PortalRailSection | string | null | undefined
    >(null);
    readonly railProviderClass = input('rail-context-region');
    readonly isSettingsRoute = input(false);
    readonly entertainmentLinks = computed(() =>
        this.workspaceLinks().filter((link) => !isToolLink(link))
    );
    readonly searchLinks = computed(() =>
        this.workspaceLinks().filter(
            (link) => link.path.join('/') === '/workspace/search'
        )
    );
    readonly toolLinks = computed(() =>
        [
            ...this.workspaceLinks().filter(
                (link) =>
                    isToolLink(link) &&
                    link.path.join('/') !== '/workspace/search'
            ),
            ...this.primaryContextLinks().filter(
                (link) => link.section === 'radio' || link.section === 'groups'
            ),
            ...this.secondaryContextLinks().filter(
                (link) =>
                    link.section !== 'search' || !this.searchLinks().length
            ),
        ].sort((a, b) => toolOrder(a) - toolOrder(b))
    );

    /** Self-hosted server storage: hidden while `inactive`. */
    readonly serverState = inject(ServerStorageStatusService).state;
    readonly serverIcon = computed(() => SERVER_ICONS[this.serverState()]);
    readonly serverLabelKey = computed(
        () => SERVER_LABEL_KEYS[this.serverState()]
    );
}

function isToolLink(link: PortalRailLink): boolean {
    return [
        '/workspace/sources',
        '/workspace/search',
        '/workspace/global-recent',
        '/workspace/downloads',
    ].includes(link.path.join('/'));
}

function toolOrder(link: PortalRailLink): number {
    if (link.path.join('/') === '/workspace/global-recent') return 0;
    if (link.section === 'recently-added') return 1;
    if (link.path.join('/') === '/workspace/sources') return 2;
    if (link.path.join('/') === '/workspace/downloads') return 3;
    return 4;
}

const SERVER_ICONS: Record<ServerConnectionState, string> = {
    inactive: 'dns',
    online: 'dns',
    offline: 'cloud_off',
    unauthorized: 'lock',
};

const SERVER_LABEL_KEYS: Record<ServerConnectionState, string> = {
    inactive: 'SERVER_STORAGE.STATUS_ONLINE',
    online: 'SERVER_STORAGE.STATUS_ONLINE',
    offline: 'SERVER_STORAGE.STATUS_OFFLINE',
    unauthorized: 'SERVER_STORAGE.STATUS_UNAUTHORIZED',
};
