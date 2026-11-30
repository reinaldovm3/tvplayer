import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { WorkspaceShellRailLinksComponent } from './workspace-shell-rail-links.component';

describe('Cine Session main navigation selection', () => {
    it('marks Discover current within a provider route without selecting a library', () => {
        TestBed.configureTestingModule({
            imports: [WorkspaceShellRailLinksComponent],
            providers: [provideRouter([])],
        });
        const fixture = TestBed.createComponent(
            WorkspaceShellRailLinksComponent
        );
        fixture.componentRef.setInput('links', [
            {
                path: ['/workspace/discover'],
                tooltip: 'Discover',
                icon: 'explore',
            },
            {
                path: ['/workspace/library/movie'],
                tooltip: 'Movies',
                icon: 'movie',
            },
        ]);
        jest.spyOn(TestBed.inject(Router), 'url', 'get').mockReturnValue(
            '/workspace/xtreams/synthetic/discover'
        );
        fixture.detectChanges();
        const current = fixture.nativeElement.querySelectorAll(
            '[aria-current="page"]'
        );
        expect(current).toHaveLength(1);
        expect(current[0].getAttribute('href')).toBe('/workspace/discover');
    });
    it.each([
        ['vod', 'movie'],
        ['series', 'series'],
        ['live', 'live'],
        ['itv', 'live'],
        ['radio', 'live'],
        ['all', 'live'],
        ['groups', 'live'],
    ])('keeps the %s catalogue within its main %s item', (section, kind) => {
        TestBed.configureTestingModule({
            imports: [WorkspaceShellRailLinksComponent],
            providers: [provideRouter([])],
        });
        const fixture = TestBed.createComponent(
            WorkspaceShellRailLinksComponent
        );
        fixture.componentRef.setInput(
            'links',
            ['movie', 'series', 'live'].map((type) => ({
                path: ['/workspace/library/' + type],
                tooltip: type,
                icon: 'tv',
            }))
        );
        fixture.componentRef.setInput('selectedSection', section);
        fixture.detectChanges();
        const current = fixture.nativeElement.querySelectorAll(
            '[aria-current="page"]'
        );
        expect(current).toHaveLength(1);
        expect(current[0].getAttribute('href')).toBe(
            '/workspace/library/' + kind
        );
        expect(current[0].classList.contains('is-active')).toBe(true);
    });
});
