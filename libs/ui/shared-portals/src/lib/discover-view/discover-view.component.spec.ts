import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { TranslateModule } from '@ngx-translate/core';
import { WorkspaceBackNavigationService } from '@iptvnator/portal/shared/data-access';
import { DiscoverViewComponent } from './discover-view.component';
import { TitleResultsComponent } from '../title-results/title-results.component';

describe('DiscoverViewComponent', () => {
    it('passes the general Xtream availability default to the existing results grid', () => {
        TestBed.configureTestingModule({
            imports: [DiscoverViewComponent, TranslateModule.forRoot()],
        });
        const fixture = TestBed.createComponent(DiscoverViewComponent);
        fixture.componentRef.setInput('facets', {
            type: 'movie',
            genreId: null,
            genreLabel: null,
            year: null,
            countryCode: null,
            countryLabel: null,
        });
        fixture.componentRef.setInput('initialFilterMode', 'available');
        fixture.componentRef.setInput('showAvailabilityFilter', true);
        fixture.detectChanges();
        const results = fixture.debugElement.query(
            By.directive(TitleResultsComponent)
        ).componentInstance as TitleResultsComponent<never>;
        expect(results.filterMode()).toBe('available');
        fixture.destroy();
    });
    it('offers its Back in the workspace header instead of its own arrow', () => {
        TestBed.configureTestingModule({
            imports: [DiscoverViewComponent, TranslateModule.forRoot()],
        });
        const fixture = TestBed.createComponent(DiscoverViewComponent);
        fixture.componentRef.setInput('facets', {
            type: 'movie',
            genreId: 18,
            genreLabel: 'Drama',
            year: null,
            countryCode: null,
            countryLabel: null,
        });
        const backClicked = jest.fn();
        fixture.componentInstance.backClicked.subscribe(backClicked);
        fixture.detectChanges();
        const backNavigation = TestBed.inject(WorkspaceBackNavigationService);

        expect(
            (fixture.nativeElement as HTMLElement).querySelector(
                '.discover-view > button'
            )
        ).toBeNull();
        expect(backNavigation.target()?.escapeShortcut()).toBe(false);
        backNavigation.goBack();
        expect(backClicked).toHaveBeenCalledTimes(1);

        fixture.destroy();
        expect(backNavigation.target()).toBeNull();
    });
});
