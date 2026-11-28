import { categoryDisplayLabel } from './category-display-label.pipe';

describe('category presentation', () => {
    it.each([
        ['Filmes | Drama', 'Drama'],
        ['Séries | Ação', 'Ação'],
        ['Series: Test', 'Test'],
        ['Movies | Filmes | Test', 'Test'],
        ['Filmes |', 'Filmes |'],
        ['Os Filmes | Clássicos', 'Os Filmes | Clássicos'],
    ])('displays %s without changing the stored name', (original, label) => {
        const category = {
            category_name: original,
            category_id: 'synthetic-id',
        };
        expect(categoryDisplayLabel(category.category_name)).toBe(label);
        expect(category).toEqual({
            category_name: original,
            category_id: 'synthetic-id',
        });
    });
});
