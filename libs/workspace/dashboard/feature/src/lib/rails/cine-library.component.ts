import {
    ChangeDetectionStrategy,
    Component,
    computed,
    inject,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { TranslatePipe } from '@ngx-translate/core';
import { selectAllPlaylistsMeta } from '@iptvnator/m3u-state';
import {
    buildPortalRailLinks,
    type PortalProvider,
} from '@iptvnator/portal/shared/util';
import {
    isStalkerAccountPlaylist,
    isXtreamAccountPlaylist,
    playlistDisplayLabel,
    type PlaylistMeta,
} from '@iptvnator/shared/interfaces';
import { StateViewComponent } from '@iptvnator/ui/state';
import {
    DashboardRailComponent,
    type DashboardRailCard,
} from './dashboard-rail.component';

export type CineLibraryKind = 'live' | 'movie' | 'series';

/** Select a source and enter its existing catalogue; never creates a new one. */
export function cineLibraryPath(
    playlist: PlaylistMeta,
    kind: CineLibraryKind
): string[] {
    const provider: PortalProvider = isXtreamAccountPlaylist(playlist)
        ? 'xtreams'
        : isStalkerAccountPlaylist(playlist)
          ? 'stalker'
          : 'playlists';
    const section =
        provider === 'playlists'
            ? 'all'
            : kind === 'movie'
              ? 'vod'
              : kind === 'live' && provider === 'stalker'
                ? 'itv'
                : kind;
    const link = buildPortalRailLinks({
        provider,
        playlistId: playlist._id,
        supportsDownloads: false,
        workspace: true,
    }).primary.find((link) => link.section === section);
    return (link?.path ?? ['/workspace/sources']).map(String);
}

@Component({
    selector: 'lib-cine-library',
    imports: [TranslatePipe, DashboardRailComponent, StateViewComponent],
    template: `
        <section class="cine-library" data-test-id="cine-library">
            <p class="cine-library__eyebrow">CINE SESSION PLAYER</p>
            <h1>{{ headingKey | translate }}</h1>
            @if (cards().length) {
                <p>{{ 'CINE.LIBRARY_DESCRIPTION' | translate }}</p>
                <lib-dashboard-rail
                    [label]="'WORKSPACE.SHELL.RAIL_SOURCES' | translate"
                    [items]="cards()"
                    [totalCount]="cards().length"
                    aspectRatio="16 / 9"
                    testId="cine-library-sources"
                />
                <p class="cine-library__note">
                    {{ 'CINE.M3U_NOTE' | translate }}
                </p>
            } @else {
                <app-state-view
                    icon="video_library"
                    [heading]="
                        'HOME.PLAYLISTS.SOURCES_WELCOME_TITLE' | translate
                    "
                    [description]="
                        'HOME.PLAYLISTS.SOURCES_WELCOME_BODY' | translate
                    "
                    [actionLabel]="'WORKSPACE.SOURCES.ADD_SOURCE' | translate"
                    actionIcon="add"
                    (action)="openSources()"
                />
            }
        </section>
    `,
    styleUrl: './cine-library.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CineLibraryComponent {
    private readonly router = inject(Router);
    private readonly playlists = inject(Store).selectSignal(
        selectAllPlaylistsMeta
    );
    readonly kind = inject(ActivatedRoute).snapshot.data[
        'cineKind'
    ] as CineLibraryKind;
    readonly headingKey =
        this.kind === 'movie'
            ? 'HOME.PLAYLISTS.CONTENT_VOD'
            : this.kind === 'series'
              ? 'HOME.PLAYLISTS.CONTENT_SERIES'
              : 'HOME.PLAYLISTS.FEATURE_LIVE_TITLE';
    readonly cards = computed<DashboardRailCard[]>(() =>
        this.playlists().map((playlist) => ({
            id: playlist._id,
            title: playlistDisplayLabel(
                playlist.title || playlist.filename || ''
            ),
            icon:
                this.kind === 'live'
                    ? 'live_tv'
                    : this.kind === 'movie'
                      ? 'movie'
                      : 'tv',
            link: cineLibraryPath(playlist, this.kind),
        }))
    );
    openSources(): void {
        void this.router.navigate(['/workspace/sources']);
    }
}
