import { TestBed } from '@angular/core/testing';
import { TranslateModule } from '@ngx-translate/core';
import { TitleResultsComponent } from './title-results.component';

describe('Title results availability defaults', () => {
    function create(initial?: 'all' | 'available') {
        TestBed.configureTestingModule({
            imports: [TitleResultsComponent, TranslateModule.forRoot()],
        });
        const fixture = TestBed.createComponent(TitleResultsComponent);
        fixture.componentRef.setInput('headingKey', 'Synthetic results');
        fixture.componentRef.setInput('showAvailabilityFilter', true);
        fixture.componentRef.setInput('items', [
            {
                tmdbId: 1,
                mediaType: 'movie',
                title: 'Synthetic available title',
                year: null,
                posterUrl: null,
                available: true,
            },
            {
                tmdbId: 2,
                mediaType: 'movie',
                title: 'Synthetic unavailable title',
                year: null,
                posterUrl: null,
                available: false,
            },
        ]);
        if (initial)
            fixture.componentRef.setInput('initialFilterMode', initial);
        fixture.detectChanges();
        return fixture;
    }

    it('preserves the default all-results presentation for existing consumers', () => {
        const fixture = create();
        expect(fixture.componentInstance.visibleItems()).toHaveLength(2);
    });
    it('starts with available titles and keeps an optional user filter through data updates', () => {
        const fixture = create('available');
        const component = fixture.componentInstance;
        expect(component.visibleItems().map((item) => item.tmdbId)).toEqual([
            1,
        ]);
        const buttons = fixture.nativeElement.querySelectorAll(
            '.title-results__filter-chip'
        ) as NodeListOf<HTMLButtonElement>;
        buttons[0].click();
        fixture.detectChanges();
        expect(component.visibleItems()).toHaveLength(2);
        fixture.componentRef.setInput('items', [...component.items()]);
        fixture.detectChanges();
        expect(component.filterMode()).toBe('all');
    });
});
