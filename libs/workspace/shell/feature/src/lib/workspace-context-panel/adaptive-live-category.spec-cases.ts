import type { ComponentFixture } from '@angular/core/testing';
import type { WorkspaceContextPanelComponent } from './workspace-context-panel.component';
interface LiveCategoryTestState {
    ready(): void;
    xtream: { setSelectedCategory: jest.Mock; setSelectedItem: jest.Mock };
    stalker: { setSelectedCategory: jest.Mock; clearSelectedItem: jest.Mock };
    navigate: jest.Mock;
}
export function registerAdaptiveLiveCategoryCases(
    getFixture: () => ComponentFixture<WorkspaceContextPanelComponent>,
    state: LiveCategoryTestState
): void {
    it.each(['xtreams', 'stalker'] as const)(
        'adaptive live category selection preserves the current playback for %s',
        (provider) => {
            getFixture().componentRef.setInput('presentation', 'adaptive');
            getFixture().componentRef.setInput('context', {
                provider,
                playlistId: provider === 'xtreams' ? 'playlist-1' : 'stalker-1',
            });
            getFixture().componentRef.setInput(
                'section',
                provider === 'xtreams' ? 'live' : 'itv'
            );
            state.ready();
            getFixture().componentInstance.onAdaptiveCategoryPicked({
                category_id: 2,
                category_name: 'Synthetic category',
            });
            if (provider === 'xtreams') {
                expect(state.xtream.setSelectedCategory).toHaveBeenCalledWith(
                    2
                );
                expect(state.xtream.setSelectedItem).not.toHaveBeenCalled();
            } else {
                expect(state.stalker.setSelectedCategory).toHaveBeenCalledWith(
                    '2'
                );
                expect(state.stalker.clearSelectedItem).not.toHaveBeenCalled();
            }
            expect(state.navigate).not.toHaveBeenCalled();
        }
    );
}
