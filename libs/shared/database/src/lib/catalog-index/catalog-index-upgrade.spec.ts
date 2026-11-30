import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { runElectronHarness } from '../testing/run-electron-harness';

describe('catalog index after actual historical initialization', () => {
    it.each(['fresh', '0.17.1', '0.24.0'])(
        'preserves %s data through repeated startup and reconstruction',
        async (version) => {
            const dir = mkdtempSync(join(tmpdir(), 'cine-catalog-upgrade-'));
            try {
                const fixture =
                    version === 'fresh'
                        ? version
                        : resolve(
                              __dirname,
                              `../testing/fixtures/v${version}-schema.sql`
                          );
                const output = await runElectronHarness(
                    resolve(__dirname, '../testing/catalog-index-upgrade.ts'),
                    [fixture],
                    {
                        coverage: /catalog-index[/\\].*\.ts$/,
                        env: { IPTVNATOR_E2E_DATA_DIR: dir },
                        timeout: 30000,
                    }
                );
                expect(output.endsWith('catalog upgrade verified')).toBe(true);
            } finally {
                rmSync(dir, { recursive: true, force: true });
            }
        },
        35000
    );
});
