import { Language, Theme } from '@iptvnator/shared/interfaces';
import {
    DEFAULT_SETTINGS,
    snapshotSettings,
    normalizeSettingsPatch,
} from './settings-store.defaults';

describe('Cine Session first-run appearance', () => {
    it('starts in Brazilian Portuguese and Obsidian dark without replacing explicit saved preferences', () => {
        expect(DEFAULT_SETTINGS.language).toBe(Language.PORTUGUESE_BRAZIL);
        expect(DEFAULT_SETTINGS.theme).toBe(Theme.DarkTheme);
        expect(
            normalizeSettingsPatch({
                language: Language.FRENCH,
                theme: Theme.LightTheme,
            })
        ).toEqual(
            expect.objectContaining({
                language: Language.FRENCH,
                theme: Theme.LightTheme,
            })
        );
    });

    it('retains the opt-out in the settings snapshot and defaults older settings to enabled', () => {
        expect(
            snapshotSettings({
                ...DEFAULT_SETTINGS,
                dashboardAmbientColors: false,
            }).dashboardAmbientColors
        ).toBe(false);
        expect(
            snapshotSettings({
                ...DEFAULT_SETTINGS,
                dashboardAmbientColors: undefined,
            }).dashboardAmbientColors
        ).toBe(true);
    });
});
