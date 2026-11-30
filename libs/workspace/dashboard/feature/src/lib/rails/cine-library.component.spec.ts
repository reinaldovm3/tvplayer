import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter, Router } from '@angular/router';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { TranslateModule } from '@ngx-translate/core';
import { selectAllPlaylistsMeta } from '@iptvnator/m3u-state';
import type { PlaylistMeta } from '@iptvnator/shared/interfaces';
import {
    CineLibraryComponent,
    type CineLibraryKind,
} from './cine-library.component';

const m3u = { _id: 'synthetic-m3u', title: 'Synthetic M3U' } as PlaylistMeta;
const xtream = {
    _id: 'synthetic-xtream',
    title: 'Synthetic Xtream',
    serverUrl: 'https://provider.example.test',
    username: 'synthetic',
    password: 'synthetic',
} as PlaylistMeta;
const stalker = {
    _id: 'synthetic-stalker',
    title: 'Synthetic Stalker',
    portalUrl: 'https://provider.example.test',
    macAddress: '00:00:00:00:00:00',
} as PlaylistMeta;

describe('Cine library source routing', () => {
    function setup(kind: CineLibraryKind, sources: PlaylistMeta[]) {
        TestBed.configureTestingModule({
            imports: [CineLibraryComponent, TranslateModule.forRoot()],
            providers: [
                provideRouter([]),
                provideMockStore({
                    selectors: [
                        { selector: selectAllPlaylistsMeta, value: sources },
                    ],
                }),
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { data: { cineKind: kind } } },
                },
            ],
        });
        const navigate = jest
            .spyOn(TestBed.inject(Router), 'navigate')
            .mockResolvedValue(true);
        const fixture = TestBed.createComponent(CineLibraryComponent);
        fixture.detectChanges();
        return { fixture, navigate };
    }

    it.each(['live', 'movie', 'series', 'discover'] as const)(
        'keeps an empty state for zero %s sources',
        (kind) => {
            const { fixture, navigate } = setup(kind, []);
            expect(fixture.componentInstance.cards()).toHaveLength(0);
            expect(navigate).not.toHaveBeenCalled();
        }
    );
    it.each(['live', 'movie', 'series', 'discover'] as const)(
        'enters one compatible %s source directly',
        (kind) => {
            const { navigate } = setup(kind, [xtream]);
            expect(navigate).toHaveBeenCalledWith(
                [
                    '/workspace',
                    'xtreams',
                    xtream._id,
                    kind === 'movie' ? 'vod' : kind,
                ],
                { replaceUrl: true }
            );
        }
    );
    it('reuses both portal Discover routes and excludes M3U', () => {
        const { fixture, navigate } = setup('discover', [m3u, xtream, stalker]);
        expect(
            fixture.componentInstance.cards().map((card) => card.link)
        ).toEqual([
            ['/workspace', 'xtreams', xtream._id, 'discover'],
            ['/workspace', 'stalker', stalker._id, 'discover'],
        ]);
        expect(navigate).not.toHaveBeenCalled();
    });
    it('offers multiple portals and excludes M3U from movies', () => {
        const { fixture, navigate } = setup('movie', [m3u, xtream, stalker]);
        expect(fixture.componentInstance.cards()).toHaveLength(2);
        expect(navigate).not.toHaveBeenCalled();
        expect(
            fixture.nativeElement.querySelectorAll('.cine-library__sources a')
        ).toHaveLength(2);
    });
    it('shows a contextual message for M3U-only movie libraries', () => {
        const { fixture, navigate } = setup('movie', [m3u]);
        expect(fixture.componentInstance.hasIncompatibleSources()).toBe(true);
        expect(navigate).not.toHaveBeenCalled();
    });
    it('reacts after the source metadata finishes loading', () => {
        const { fixture, navigate } = setup('series', []);
        TestBed.inject(MockStore).overrideSelector(selectAllPlaylistsMeta, [
            stalker,
        ]);
        TestBed.inject(MockStore).refreshState();
        fixture.detectChanges();
        expect(navigate).toHaveBeenCalledWith(
            ['/workspace', 'stalker', stalker._id, 'series'],
            { replaceUrl: true }
        );
    });
});
