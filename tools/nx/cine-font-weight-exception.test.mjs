import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { findWorkspaceWeights } from './check-font-weights.mjs';
import {
    CINE_HERO_FILE,
    CINE_FACE_FILE,
} from './cine-font-weight-exception.mjs';

const face = readFileSync(CINE_FACE_FILE, 'utf8');
const hero = `.hero__title {
    font-family: var(--app-font-display);
    font-weight: 800;
}`;
const check = (title = hero, font = face, file = CINE_HERO_FILE) =>
    findWorkspaceWeights([
        { file, source: title },
        { file: CINE_FACE_FILE, source: font },
    ]).findings;

test('accepts only the approved Home title with its local Figtree face', () => {
    assert.deepEqual(check(), []);
});

test('rejects 800 in another file, selector, grouped or nested selector', () => {
    assert.equal(check(hero, face, 'libs/other.scss').length, 1);
    for (const selector of [
        '.other',
        '.hero__title, .other',
        '.wrapper .hero__title',
    ]) {
        assert.equal(check(hero.replace('.hero__title', selector)).length, 1);
    }
    assert.equal(check(`.wrapper { ${hero} }`).length, 1);
});

test('rejects undeclared weights and computed/indirect uses in the hero', () => {
    for (const weight of ['900', '750', 'var(--weight, 800)', '400 + 400']) {
        assert.ok(check(hero.replace('800', weight)).length > 0);
    }
    assert.ok(
        check(hero.replace('font-weight: 800', 'font: 800 24px Figtree'))
            .length > 0
    );
});

test('requires the normal local Figtree 800 face and exact source', () => {
    for (const font of [
        '',
        face.replace('font-weight: 800', 'font-weight: 700'),
        face.replace('figtree-latin-800-normal.woff2', 'missing.woff2'),
        face.replaceAll('font-family: Figtree', 'font-family: Other'),
    ]) {
        assert.ok(
            check(hero, font).some((finding) => finding.file === CINE_HERO_FILE)
        );
    }
});

test('does not exempt another font family or weaken the Mono cap', () => {
    assert.ok(
        check(hero.replace('var(--app-font-display)', 'JetBrains Mono'))
            .length > 0
    );
    assert.ok(
        check(hero.replace('var(--app-font-display)', 'Other')).length > 0
    );
});
