import { blocksOf, lex } from './font-weight-lexer.mjs';

// Issue #3 / VALIDATION-PROPOSAL.md: one local face and one Home title.
// Keep the general scale and the independent JetBrains Mono cap unchanged.
export const CINE_HERO_FILE =
    'libs/workspace/dashboard/feature/src/lib/rails/dashboard-hero.component.scss';
export const CINE_FACE_FILE = 'apps/web/src/_cine-fonts.scss';
export const CINE_FACE_ASSET =
    'apps/web/src/assets/fonts/cine-session/figtree-latin-800-normal.woff2';

function topLevelBlocks(source) {
    const parsed = lex('source.scss', source);
    const blocks = blocksOf(parsed);
    return blocks
        .filter(
            (block) =>
                !blocks.some(
                    (outer) =>
                        outer.start < block.start && outer.end > block.end
                )
        )
        .map((block) => ({
            ...block,
            body: parsed.text.slice(block.start + 1, block.end),
            source: source.slice(block.start + 1, block.end),
        }));
}

function isFace(block) {
    return (
        block.prelude.trim() === '@font-face' &&
        /font-family:\s*Figtree\s*;/.test(block.body) &&
        /font-style:\s*normal\s*;/.test(block.body) &&
        /font-weight:\s*800\s*;/.test(block.body) &&
        /src:\s*url\(['"]\.\/assets\/fonts\/cine-session\/figtree-latin-800-normal\.woff2['"]\)\s*format\(['"]woff2['"]\)\s*;/.test(
            block.source
        )
    );
}

export function applyCineWeightException(findings, sources) {
    const sourceOf = new Map(sources.map(({ file, source }) => [file, source]));
    const faceSource = sourceOf.get(CINE_FACE_FILE) ?? '';
    const faces = topLevelBlocks(faceSource).filter(isFace);
    if (faces.length !== 1) return findings;

    return findings.filter((finding) => {
        if (
            finding.cap ||
            finding.computed ||
            finding.name !== 'font-weight' ||
            String(finding.value) !== '800'
        )
            return true;
        if (![CINE_FACE_FILE, CINE_HERO_FILE].includes(finding.file))
            return true;
        const source = sourceOf.get(finding.file) ?? '';
        // An exception never accepts a second declaration on the same line.
        const line = source.split('\n')[finding.line - 1]?.trim();
        if (line !== 'font-weight: 800;') return true;
        const index = source
            .split('\n')
            .slice(0, finding.line - 1)
            .reduce((sum, text) => sum + text.length + 1, 0);
        const blocks =
            finding.file === CINE_FACE_FILE
                ? faces
                : topLevelBlocks(source).filter(
                      (block) =>
                          block.prelude.trim() === '.hero__title' &&
                          /font-family:\s*var\(--app-font-display\)\s*;/.test(
                              block.body
                          )
                  );
        return !blocks.some(
            (block) =>
                index > block.start &&
                index < block.end &&
                !/[{}]/.test(block.body)
        );
    });
}
