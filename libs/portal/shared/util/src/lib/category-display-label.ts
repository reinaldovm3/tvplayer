/** Presentation only: never mutate provider category names or identities. */
export function categoryDisplayLabel(name: string): string {
    return (
        name
            .replace(/^(?:(?:filmes|s[ée]ries|movies)\s*[|:]\s*)+/i, '')
            .trim() || name
    );
}
