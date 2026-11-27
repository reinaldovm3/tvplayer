// Development only: reuse upstream's documented isolated-profile mechanism.
const { spawnSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const path = require('node:path');

const workspace = path.resolve(__dirname, '../..');
const requiredNode = readFileSync(path.join(workspace, '.nvmrc'), 'utf8').trim();
if (process.versions.node !== requiredNode) {
    console.error(`Use Node ${requiredNode} from FNM for this workspace.`);
    process.exit(1);
}

// Fixed workspace-local root: inherited overrides must never select real data.
const dataRoot = path.join(workspace, 'tmp', 'cine-session-development');
const env = {
    ...process.env,
    IPTVNATOR_E2E_DATA_DIR: dataRoot,
    IPTVNATOR_DATA_DIR: dataRoot,
    IPTVNATOR_COMPILE_CACHE_DIR: path.join(dataRoot, 'v8-compile-cache'),
    // Frame-copy relaxes the renderer sandbox; it is outside Foundation scope.
    IPTVNATOR_ENABLE_EMBEDDED_MPV_FRAME_COPY: '0',
};

const rawArgs = process.argv.slice(2);
const args = rawArgs[0] === '--' ? rawArgs.slice(1) : rawArgs;
if (args[0] === '--check') {
    console.log(JSON.stringify({
        dataRoot,
        userData: path.join(dataRoot, 'user-data'),
        config: path.join(dataRoot, 'config'),
        compileCache: env.IPTVNATOR_COMPILE_CACHE_DIR,
        frameCopy: env.IPTVNATOR_ENABLE_EMBEDDED_MPV_FRAME_COPY,
    }));
    process.exit(0);
}

const result = spawnSync(process.execPath, [
    require.resolve('nx/bin/nx.js'),
    'serve', 'electron-backend',
    ...args,
], { cwd: workspace, env, stdio: 'inherit' });
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
