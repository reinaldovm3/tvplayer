import type { ComponentFixture } from '@angular/core/testing';
import type { UnifiedCollectionItem } from '@iptvnator/portal/shared/util';
import type { UnifiedCollectionPageComponent } from './unified-collection-page.component';

export function registerAdaptiveCollectionCases(
    getFixture: () => ComponentFixture<UnifiedCollectionPageComponent>
): void {
    it('adaptive favorites filters reuse type tabs and keep All separate from provider content types', async () => {
        getFixture().detectChanges();
        await getFixture().whenStable();
        const component = getFixture().componentInstance;
        component.isLoading.set(false);
        component.allItems.set(
            ['live', 'movie', 'series'].map(
                (contentType, index) =>
                    ({
                        uid: `synthetic-${index}`,
                        name: `Synthetic ${contentType}`,
                        contentType,
                        sourceType: 'xtream',
                        playlistId: 'synthetic-source',
                        playlistName: 'Synthetic source',
                        xtreamId: index + 1,
                    }) as UnifiedCollectionItem
            )
        );
        getFixture().detectChanges();
        expect(component.allFavorites()).toBe(true);
        expect(
            getFixture().nativeElement.querySelectorAll('app-unified-grid-tab')
        ).toHaveLength(2);
        expect(
            getFixture().nativeElement.querySelectorAll('app-unified-live-tab')
        ).toHaveLength(1);
        component.onFavoriteFilterChange('movie');
        getFixture().detectChanges();
        expect(component.allFavorites()).toBe(false);
        expect(component.selectedContentType()).toBe('movie');
        expect(
            getFixture().nativeElement.querySelectorAll('app-unified-grid-tab')
        ).toHaveLength(1);
        expect(
            getFixture().nativeElement.querySelectorAll('app-unified-live-tab')
        ).toHaveLength(0);
        component.onFavoriteFilterChange('all');
        getFixture().detectChanges();
        expect(component.allFavorites()).toBe(true);
        expect(component.selectedContentType()).toBe('movie');
    });

    it('adaptive favorites overview does not change recent-history filtering', () => {
        getFixture().componentRef.setInput('mode', 'recent');
        getFixture().detectChanges();
        expect(getFixture().componentInstance.allFavorites()).toBe(false);
    });
}
