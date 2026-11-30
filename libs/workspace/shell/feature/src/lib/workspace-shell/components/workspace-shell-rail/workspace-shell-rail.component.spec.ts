import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { provideRouter } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { of } from 'rxjs';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ServerStorageStatusService } from '@iptvnator/services';
import { WorkspaceShellRailComponent } from './workspace-shell-rail.component';
import { WorkspaceNavigationIconComponent } from '../workspace-navigation-icon.component';

@Component({
    selector: 'app-workspace-shell-rail-links',
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: true,
})
class MockWorkspaceShellRailLinksComponent {
    readonly links = input<unknown[]>([]);
    readonly showLabels = input(false);
    readonly selectedSection = input<string | null>(null);
    readonly activeClass = input('active');
}

describe('WorkspaceShellRailComponent', () => {
    let fixture: ComponentFixture<WorkspaceShellRailComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [WorkspaceShellRailComponent],
            providers: [
                provideRouter([]),
                {
                    provide: TranslateService,
                    useValue: {
                        instant: (key: string) => key,
                        get: (key: string) => of(key),
                        stream: (key: string) => of(key),
                        onLangChange: of(null),
                        onTranslationChange: of(null),
                        onDefaultLangChange: of(null),
                        currentLang: 'en',
                        defaultLang: 'en',
                    },
                },
            ],
        })
            .overrideComponent(WorkspaceShellRailComponent, {
                set: {
                    imports: [
                        MatIcon,
                        MatTooltip,
                        MockWorkspaceShellRailLinksComponent,
                        RouterLink,
                        TranslatePipe,
                        WorkspaceNavigationIconComponent,
                    ],
                },
            })
            .compileComponents();

        fixture = TestBed.createComponent(WorkspaceShellRailComponent);
    });

    it('issue 1 separates global search and orders tools without losing the provider fallback', () => {
        fixture.componentRef.setInput('workspaceLinks', [
            {
                icon: 'dashboard',
                tooltip: 'Home',
                path: ['/workspace/dashboard'],
            },
            {
                icon: 'playlist_play',
                tooltip: 'Sources',
                path: ['/workspace/sources'],
            },
            {
                icon: 'search',
                tooltip: 'Global search',
                path: ['/workspace/search'],
            },
            {
                icon: 'download',
                tooltip: 'Downloads',
                path: ['/workspace/downloads'],
            },
            {
                icon: 'history',
                tooltip: 'History',
                path: ['/workspace/global-recent'],
            },
        ]);
        fixture.componentRef.setInput('secondaryContextLinks', [
            {
                icon: 'search',
                tooltip: 'Advanced',
                path: ['/workspace/xtreams/synthetic/search'],
                section: 'search',
            },
            {
                icon: 'new_releases',
                tooltip: 'Recent additions',
                path: ['/workspace/xtreams/synthetic/recently-added'],
                section: 'recently-added',
            },
        ]);
        fixture.detectChanges();
        expect(
            fixture.componentInstance.searchLinks().map((link) => link.tooltip)
        ).toEqual(['Global search']);
        expect(
            fixture.componentInstance
                .entertainmentLinks()
                .map((link) => link.tooltip)
        ).toEqual(['Home']);
        expect(
            fixture.componentInstance.toolLinks().map((link) => link.tooltip)
        ).toEqual(['History', 'Recent additions', 'Sources', 'Downloads']);
        expect(
            fixture.nativeElement.querySelector('.rail-global-search')
        ).not.toBeNull();
        fixture.componentRef.setInput('workspaceLinks', []);
        fixture.detectChanges();
        expect(
            fixture.componentInstance
                .toolLinks()
                .some((link) => link.section === 'search')
        ).toBe(true);
    });

    it('removes the redundant provider region and preserves active settings', () => {
        fixture.componentRef.setInput('primaryContextLinks', [
            {
                icon: 'movie',
                tooltip: 'Movies',
                path: ['/workspace', 'xtreams', 'pl-1', 'vod'],
                section: 'vod',
            },
        ]);
        fixture.componentRef.setInput(
            'railProviderClass',
            'rail-context-region rail-context-region--xtreams'
        );
        fixture.componentRef.setInput('isSettingsRoute', true);
        fixture.detectChanges();

        expect(
            fixture.nativeElement.querySelector('.rail-context-region--xtreams')
        ).toBeNull();
        expect(
            fixture.nativeElement.querySelector('.rail-shortcut.is-active')
        ).not.toBeNull();
    });

    it('uses the original SVG brand in one accessible workspace link', () => {
        fixture.detectChanges();

        expect(
            fixture.nativeElement
                .querySelector('.cine-brand__mark')
                .getAttribute('src')
        ).toBe('assets/brand/cinesession-symbol-small.svg');
        expect(
            fixture.nativeElement
                .querySelector('.cine-brand__wordmark')
                .getAttribute('src')
        ).toBe('assets/brand/cinesession-wordmark.svg');
        expect(
            fixture.nativeElement.querySelector('.app-rail')?.firstElementChild
                ?.tagName
        ).toBe('A');
        expect(
            fixture.nativeElement
                .querySelector('.cine-brand')
                ?.getAttribute('aria-label')
        ).toBe('CINE SESSION PLAYER');
    });

    it('groups existing destinations without changing their order or routes and labels Settings', () => {
        const paths = [
            'dashboard',
            'library/live',
            'library/movie',
            'library/series',
            'global-favorites',
            'sources',
            'search',
            'global-recent',
        ];
        const links = paths.map((path) => ({
            path: [`/workspace/${path}`],
            icon: 'tv',
            tooltip: path,
        }));
        fixture.componentRef.setInput('workspaceLinks', links);
        fixture.detectChanges();
        expect(fixture.componentInstance.entertainmentLinks()).toEqual(
            links.slice(0, 5)
        );
        expect(fixture.componentInstance.searchLinks()).toEqual([links[6]]);
        expect(fixture.componentInstance.toolLinks()).toEqual([
            links[7],
            links[5],
        ]);
        expect(
            fixture.nativeElement.querySelectorAll('.rail-section-divider')
        ).toHaveLength(2);
        expect(
            fixture.nativeElement.querySelector('.rail-shortcut__label')
                .textContent
        ).toContain('WORKSPACE.SHELL.RAIL_SETTINGS');
        expect(
            fixture.nativeElement
                .querySelector('.rail-footer svg')
                .getAttribute('stroke-width')
        ).toBe('1.6');
    });

    describe('server status', () => {
        const instance = {
            service: 'iptvnator',
            apiVersion: 1,
            instanceId: 'i',
            storage: 'server',
            auth: 'none',
        } as const;
        const indicator = (): HTMLElement | null =>
            fixture.nativeElement.querySelector(
                '[data-test-id="rail-server-status"]'
            );

        it('hides the indicator without server storage', () => {
            fixture.detectChanges();

            expect(indicator()).toBeNull();
        });

        it('shows the connection state and links to Settings → Server', () => {
            const status = TestBed.inject(ServerStorageStatusService);
            status.activate(instance, () => undefined);
            fixture.detectChanges();

            expect(indicator()?.dataset['state']).toBe('online');
            expect(indicator()?.getAttribute('href')).toBe(
                '/workspace/settings/server'
            );

            status.reportOffline();
            fixture.detectChanges();

            expect(indicator()?.dataset['state']).toBe('offline');
            expect(indicator()?.textContent).toContain('cloud_off');
            expect(indicator()?.getAttribute('aria-label')).toBe(
                'SERVER_STORAGE.STATUS_OFFLINE'
            );
        });
    });
});
