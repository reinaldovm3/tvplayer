import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { resolveCoveragePnpmCommand } from './coverage-pnpm-command.mjs';

function removeOwnedFixture(root) {
    assert.equal(path.dirname(path.resolve(root)), path.resolve(tmpdir()));
    assert.match(path.basename(root), /^coverage(?: launch with spaces|-missing-corepack)-/);
    rmSync(root, { recursive: true, force: true });
}

test('preserves the pnpm command and argument array outside Windows', () => {
    const args = ['nx', 'run', 'example:test'];
    for (const platform of ['linux', 'darwin']) {
        const result = resolveCoveragePnpmCommand(args, { platform, corepackEntry: '/absent/corepack.js' });
        assert.equal(result.command, 'pnpm');
        assert.equal(result.args, args);
    }
});

test('Windows Node launch preserves the repository pin, literal arguments and failing exit code', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'coverage launch with spaces-'));
    try {
        const corepackEntry = path.join(root, 'corepack entry.cjs');
        writeFileSync(corepackEntry, 'console.log(JSON.stringify(process.argv.slice(2))); process.exitCode = 17;\n');
        const args = ['nx', 'run', 'example:test', '--coverageDirectory=directory with spaces', '*.{ts,js}', 'literal&value', 'quoted"value', 'ação'];
        const invocation = resolveCoveragePnpmCommand(args, { platform: 'win32', corepackEntry });
        assert.equal(invocation.command, process.execPath);
        // Real Node subprocess, including a script path with spaces. No shell.
        const result = spawnSync(invocation.command, invocation.args, {
            cwd: root,
            shell: false,
            encoding: 'utf8',
            timeout: 10_000,
        });
        assert.ifError(result.error);
        assert.equal(result.status, 17, result.stderr);
        const { packageManager } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
        assert.deepEqual(JSON.parse(result.stdout), [packageManager, ...args]);
    } finally {
        removeOwnedFixture(root);
    }
});

test('Windows reports missing Corepack without falling back to a shell', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'coverage-missing-corepack-'));
    try {
        assert.throws(() => resolveCoveragePnpmCommand([], {
            platform: 'win32', corepackEntry: path.join(root, 'absent.cjs'),
        }), /existing Corepack JavaScript entry/);
    } finally {
        removeOwnedFixture(root);
    }
});
