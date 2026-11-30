import { Injectable, computed, signal } from '@angular/core';

/** Only the chosen mode persists; temporary expansion belongs to this session. */
@Injectable({ providedIn: 'root' })
export class WorkspaceRailPreferencesService {
    private readonly key = 'cine-session.sidebar.compact.v1';
    readonly compact = signal(this.read());
    readonly temporarilyExpanded = signal(false);
    readonly expanded = computed(
        () => !this.compact() || this.temporarilyExpanded()
    );

    setCompact(compact: boolean): void {
        this.compact.set(compact);
        this.temporarilyExpanded.set(false);
        try {
            localStorage.setItem(this.key, String(compact));
        } catch {
            // Session mode remains usable when profile storage is unavailable.
        }
    }

    private read(): boolean {
        try {
            return localStorage.getItem(this.key) === 'true';
        } catch {
            return false;
        }
    }
}
