// Protected desktop development; the Electron entry also enforces isolation.
const { spawnSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { homedir } = require('node:os');

const workspace = path.resolve(__dirname, '../..');
const requiredNode = readFileSync(
    path.join(workspace, '.nvmrc'),
    'utf8'
).trim();
if (process.versions.node !== requiredNode) {
    console.error(`Use Node ${requiredNode} from FNM for this workspace.`);
    process.exit(1);
}

const appData =
    process.platform === 'win32'
        ? process.env.APPDATA
        : process.platform === 'darwin'
          ? path.join(homedir(), 'Library', 'Application Support')
          : process.env.XDG_CONFIG_HOME || path.join(homedir(), '.config');
const dataRoot = path.join(appData, 'cine-session-player-development');
const env = {
    ...process.env,
    // The normal launcher can never select a test or IPTVnator profile.
    CINE_SESSION_TEST_DATA_DIR: '',
    IPTVNATOR_E2E_DATA_DIR: '',
    IPTVNATOR_DATA_DIR: '',
    IPTVNATOR_COMPILE_CACHE_DIR: '',
    // Frame-copy relaxes the renderer sandbox; it is outside Foundation scope.
    IPTVNATOR_ENABLE_EMBEDDED_MPV_FRAME_COPY: '0',
};

const rawArgs = process.argv.slice(2);
const args = rawArgs[0] === '--' ? rawArgs.slice(1) : rawArgs;
if (args[0] === '--check') {
    console.log(
        JSON.stringify({
            dataRoot,
            userData: path.join(dataRoot, 'user-data'),
            config: path.join(dataRoot, 'config'),
            compileCache: path.join(dataRoot, 'v8-compile-cache'),
            frameCopy: env.IPTVNATOR_ENABLE_EMBEDDED_MPV_FRAME_COPY,
        })
    );
    process.exit(0);
}

const result = spawnSync(
    process.execPath,
    [require.resolve('nx/bin/nx.js'), 'serve', 'electron-backend', ...args],
    { cwd: workspace, env, stdio: 'inherit' }
);
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
