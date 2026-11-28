import { Injectable, signal } from '@angular/core';

interface CategoryPreference {
    quick?: string[];
    last?: string;
}

/** Renderer profile storage: IDs only, separate source/provider/section keys. */
@Injectable({ providedIn: 'root' })
export class AdaptiveCategoryPreferencesService {
    private readonly key = 'cine-session.category-navigation.v1';
    private readonly state = signal<Record<string, CategoryPreference>>(
        this.read()
    );

    get(context: string): CategoryPreference {
        return this.state()[context] ?? {};
    }
    update(context: string, patch: CategoryPreference): void {
        const entry = { ...this.get(context), ...patch };
        if (JSON.stringify(entry) === JSON.stringify(this.get(context))) return;
        const next = { ...this.state(), [context]: entry };
        this.state.set(next);
        try {
            localStorage.setItem(this.key, JSON.stringify(next));
        } catch {
            /* Keep session preferences if storage is unavailable. */
        }
    }
    private read(): Record<string, CategoryPreference> {
        try {
            const data: unknown = JSON.parse(
                localStorage.getItem(this.key) ?? '{}'
            );
            if (!data || typeof data !== 'object' || Array.isArray(data))
                return {};
            const result: Record<string, CategoryPreference> = {};
            for (const [key, value] of Object.entries(data)) {
                if (!value || typeof value !== 'object') continue;
                const entry = value as CategoryPreference;
                result[key] = {
                    quick: Array.isArray(entry.quick)
                        ? entry.quick.filter((id) => typeof id === 'string')
                        : undefined,
                    last:
                        typeof entry.last === 'string' ? entry.last : undefined,
                };
            }
            return result;
        } catch {
            return {};
        }
    }
}
