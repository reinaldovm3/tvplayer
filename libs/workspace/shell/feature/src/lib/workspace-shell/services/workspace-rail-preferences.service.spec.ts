import { WorkspaceRailPreferencesService } from './workspace-rail-preferences.service';

describe('Sidebar preference', () => {
    const key = 'cine-session.sidebar.compact.v1';
    beforeEach(() => localStorage.removeItem(key));
    afterEach(() => {
        jest.restoreAllMocks();
        localStorage.removeItem(key);
    });
    it('starts expanded and restores only the chosen mode after reopening', () => {
        const first = new WorkspaceRailPreferencesService();
        expect(first.expanded()).toBe(true);
        first.setCompact(true);
        expect(first.expanded()).toBe(false);
        first.temporarilyExpanded.set(true);
        expect(first.expanded()).toBe(true);
        const reopened = new WorkspaceRailPreferencesService();
        expect(reopened.compact()).toBe(true);
        expect(reopened.expanded()).toBe(false);
        reopened.setCompact(false);
        expect(new WorkspaceRailPreferencesService().expanded()).toBe(true);
    });
    it('ignores malformed values and stays usable if storage is denied', () => {
        localStorage.setItem(key, 'invalid');
        expect(new WorkspaceRailPreferencesService().expanded()).toBe(true);
        jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('unavailable');
        });
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('unavailable');
        });
        const preference = new WorkspaceRailPreferencesService();
        preference.setCompact(true);
        expect(preference.expanded()).toBe(false);
    });
});
