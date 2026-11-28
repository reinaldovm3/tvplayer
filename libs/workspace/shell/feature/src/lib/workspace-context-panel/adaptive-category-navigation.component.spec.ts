import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AdaptiveCategoryNavigationComponent } from './adaptive-category-navigation.component';
import { AdaptiveCategoryPreferencesService } from './adaptive-category-preferences.service';

describe('adaptive category navigation', () => {
    const items = [
        { category_id: '1', category_name: 'Filmes | Synthetic drama' },
        { category_id: '2', category_name: 'Synthetic comedy' },
    ];
    beforeEach(() => {
        localStorage.removeItem('cine-session.category-navigation.v1');
        TestBed.configureTestingModule({
            imports: [
                AdaptiveCategoryNavigationComponent,
                TranslateModule.forRoot(),
            ],
            providers: [provideRouter([])],
        });
    });
    function setup(restore = false) {
        const fixture = TestBed.createComponent(
            AdaptiveCategoryNavigationComponent
        );
        fixture.componentRef.setInput('contextKey', 'synthetic-source:vod');
        fixture.componentRef.setInput('items', items);
        fixture.componentRef.setInput('ready', true);
        fixture.componentRef.setInput('restoreAllowed', restore);
        return fixture;
    }
    it('shows All and real quick categories without changing provider labels', () => {
        const fixture = setup();
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Synthetic drama');
        expect(fixture.nativeElement.textContent).not.toContain('Filmes |');
        expect(items[0].category_name).toBe('Filmes | Synthetic drama');
        expect(fixture.componentInstance.quick()).toHaveLength(2);
    });
    it('persists personalization separately by source and section', () => {
        const fixture = setup();
        fixture.detectChanges();
        fixture.componentInstance.toggleQuick(items[0]);
        expect(fixture.componentInstance.quick()).toEqual([items[1]]);
        const prefs = TestBed.inject(AdaptiveCategoryPreferencesService);
        expect(prefs.get('synthetic-source:series').quick).toBeUndefined();
        expect(prefs.get('other-synthetic-source:vod').quick).toBeUndefined();
        expect(
            new AdaptiveCategoryPreferencesService().get('synthetic-source:vod')
                .quick
        ).toEqual(['2']);
    });
    it('restores a real last category only on the unscoped catalogue', () => {
        TestBed.inject(AdaptiveCategoryPreferencesService).update(
            'synthetic-source:vod',
            { last: '2' }
        );
        const fixture = setup(true),
            picked = jest.fn();
        fixture.componentInstance.categoryPicked.subscribe(picked);
        fixture.detectChanges();
        expect(picked).toHaveBeenCalledWith(items[1]);
    });
    it('does not replace an explicit route category or restore a missing category', () => {
        TestBed.inject(AdaptiveCategoryPreferencesService).update(
            'synthetic-source:vod',
            { last: '2' }
        );
        const fixture = setup(false),
            picked = jest.fn();
        fixture.componentRef.setInput('selected', '1');
        fixture.componentInstance.categoryPicked.subscribe(picked);
        fixture.detectChanges();
        expect(picked).not.toHaveBeenCalled();
        expect(
            TestBed.inject(AdaptiveCategoryPreferencesService).get(
                'synthetic-source:vod'
            ).last
        ).toBe('1');
    });
    it('keeps active quick chips inert and emits the All scope explicitly', () => {
        const fixture = setup(),
            picked = jest.fn();
        fixture.componentRef.setInput('selected', '1');
        fixture.componentInstance.categoryPicked.subscribe(picked);
        fixture.detectChanges();
        fixture.componentInstance.pick(items[0]);
        expect(picked).not.toHaveBeenCalled();
        fixture.componentInstance.pick(fixture.componentInstance.all());
        expect(picked).toHaveBeenCalledWith(
            expect.objectContaining({ category_id: '*' })
        );
    });
    it('does not overwrite preferences before categories become ready', () => {
        const prefs = TestBed.inject(AdaptiveCategoryPreferencesService);
        prefs.update('synthetic-source:vod', { last: '2' });
        const fixture = setup(true);
        fixture.componentRef.setInput('ready', false);
        fixture.detectChanges();
        expect(prefs.get('synthetic-source:vod').last).toBe('2');
    });
    it('ignores malformed storage and writes only real preference changes', () => {
        localStorage.setItem('cine-session.category-navigation.v1', '{invalid');
        const prefs = new AdaptiveCategoryPreferencesService();
        expect(prefs.get('synthetic-source:vod')).toEqual({});
        const write = jest.spyOn(Storage.prototype, 'setItem');
        prefs.update('synthetic-source:vod', { quick: [] });
        prefs.update('synthetic-source:vod', { quick: [] });
        expect(write).toHaveBeenCalledTimes(1);
        write.mockRestore();
    });
});
