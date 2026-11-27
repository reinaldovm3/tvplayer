import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

/** Keep pnpm's Unix launch unchanged; Windows shims need a real executable. */
export function resolveCoveragePnpmCommand(
    args,
    {
        platform = process.platform,
        execPath = process.execPath,
        corepackEntry = path.join(
            path.dirname(execPath), 'node_modules/corepack/dist/corepack.js'
        ),
    } = {}
) {
    if (platform !== 'win32') return { command: 'pnpm', args };

    if (!existsSync(corepackEntry)) {
        throw new Error(
            'Coverage requires the existing Corepack JavaScript entry beside the active Node installation.'
        );
    }
    // The JUnit fixture runs from a temporary cwd with its own package.json.
    // Always take the complete version/hash pin from this repository instead.
    const { packageManager } = JSON.parse(
        readFileSync(new URL('../../package.json', import.meta.url), 'utf8')
    );
    if (
        typeof packageManager !== 'string' ||
        !/^pnpm@\d+\.\d+\.\d+(?:\+sha\d+\.[a-f0-9]+)?$/.test(packageManager)
    ) {
        throw new Error(
            'Coverage requires an exact pnpm packageManager pin in the repository package.json.'
        );
    }
    return { command: execPath, args: [corepackEntry, packageManager, ...args] };
}
