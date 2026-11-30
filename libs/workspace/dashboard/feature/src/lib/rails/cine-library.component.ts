import {
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    inject,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIcon } from '@angular/material/icon';
import { Store } from '@ngrx/store';
import { TranslatePipe } from '@ngx-translate/core';
import {
    selectActivePlaylistId,
    selectAllPlaylistsMeta,
} from '@iptvnator/m3u-state';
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
import type { DashboardRailCard } from './dashboard-rail.component';

export type CineLibraryKind = 'live' | 'movie' | 'series' | 'discover';

export function isCineLibrarySource(
    playlist: PlaylistMeta,
    kind: CineLibraryKind
): boolean {
    if (kind === 'discover') return isXtreamAccountPlaylist(playlist);
    return (
        kind === 'live' ||
        isXtreamAccountPlaylist(playlist) ||
        isStalkerAccountPlaylist(playlist)
    );
}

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
    if (kind === 'discover' && provider !== 'playlists')
        return ['/workspace', provider, playlist._id, 'discover'];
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
    imports: [TranslatePipe, RouterLink, MatIcon, StateViewComponent],
    template: `
        <section class="cine-library" data-test-id="cine-library">
            <p class="cine-library__eyebrow">CINE SESSION PLAYER</p>
            <h1>{{ headingKey | translate }}</h1>
            @if (cards().length) {
                <p>{{ 'CINE.LIBRARY_DESCRIPTION' | translate }}</p>
                <nav
                    class="cine-library__sources"
                    data-test-id="cine-library-sources"
                    [attr.aria-label]="
                        'WORKSPACE.SHELL.RAIL_SOURCES' | translate
                    "
                >
                    @for (card of cards(); track card.id) {
                        <a [routerLink]="card.link">
                            <mat-icon aria-hidden="true">{{
                                card.icon
                            }}</mat-icon>
                            <span>{{ card.title }}</span>
                            <mat-icon aria-hidden="true"
                                >chevron_right</mat-icon
                            >
                        </a>
                    }
                </nav>
            } @else {
                <app-state-view
                    icon="video_library"
                    [heading]="
                        'HOME.PLAYLISTS.SOURCES_WELCOME_TITLE' | translate
                    "
                    [description]="
                        (hasIncompatibleSources()
                            ? 'CINE.M3U_NOTE'
                            : 'HOME.PLAYLISTS.SOURCES_WELCOME_BODY'
                        ) | translate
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
    private readonly activePlaylistId = inject(Store).selectSignal(
        selectActivePlaylistId
    );
    private readonly playlists = inject(Store).selectSignal(
        selectAllPlaylistsMeta
    );
    readonly kind = inject(ActivatedRoute).snapshot.data[
        'cineKind'
    ] as CineLibraryKind;
    readonly headingKey =
        this.kind === 'discover'
            ? 'CINE.DISCOVER'
            : this.kind === 'movie'
              ? 'HOME.PLAYLISTS.CONTENT_VOD'
              : this.kind === 'series'
                ? 'HOME.PLAYLISTS.CONTENT_SERIES'
                : 'HOME.PLAYLISTS.FEATURE_LIVE_TITLE';
    readonly cards = computed<DashboardRailCard[]>(() =>
        this.playlists()
            .filter((playlist) => isCineLibrarySource(playlist, this.kind))
            .map((playlist) => ({
                id: playlist._id,
                title: playlistDisplayLabel(
                    playlist.title || playlist.filename || ''
                ),
                icon:
                    this.kind === 'discover'
                        ? 'explore'
                        : this.kind === 'live'
                          ? 'live_tv'
                          : this.kind === 'movie'
                            ? 'movie'
                            : 'tv',
                link: cineLibraryPath(playlist, this.kind),
            }))
    );
    readonly hasIncompatibleSources = computed(
        () => this.playlists().length > 0 && this.cards().length === 0
    );

    constructor() {
        effect(() => {
            const cards = this.cards();
            const active =
                this.kind === 'discover'
                    ? cards.find((card) => card.id === this.activePlaylistId())
                    : undefined;
            const target =
                active ?? (cards.length === 1 ? cards[0] : undefined);
            if (target)
                void this.router.navigate(target.link, { replaceUrl: true });
        });
    }
    openSources(): void {
        void this.router.navigate(['/workspace/sources']);
    }
}
