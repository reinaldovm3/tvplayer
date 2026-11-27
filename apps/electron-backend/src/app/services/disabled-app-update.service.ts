import {
    ELECTRON_BRIDGE_APP_UPDATE_STATUSES,
    appVersionChannel,
    type AppUpdateChannel,
    type ElectronBridgeAppUpdateReleaseNotes,
    type ElectronBridgeAppUpdateStatus,
} from '@iptvnator/shared/interfaces';

/** No updater dependency, network fetch, feed, download or install path. */
export class DisabledAppUpdateService {
    private channel: AppUpdateChannel = 'stable';

    constructor(private readonly currentVersion: string) {}

    getStatus(): ElectronBridgeAppUpdateStatus {
        return {
            status: ELECTRON_BRIDGE_APP_UPDATE_STATUSES.Unsupported,
            currentVersion: this.currentVersion,
            supportedSelfUpdate: false,
            manualDownloadUrl: 'https://github.com/reinaldovm3/tvplayer',
            channel: this.channel,
            installedChannel: appVersionChannel(this.currentVersion),
        };
    }

    setChannel(channel: AppUpdateChannel): void {
        this.channel = channel;
    }

    async checkForUpdates(): Promise<ElectronBridgeAppUpdateStatus> {
        return this.getStatus();
    }

    async checkForUpdatesOnStartup(): Promise<ElectronBridgeAppUpdateStatus> {
        return this.getStatus();
    }

    async downloadUpdate(): Promise<ElectronBridgeAppUpdateStatus> {
        return this.getStatus();
    }

    installUpdate(): ElectronBridgeAppUpdateStatus {
        return this.getStatus();
    }

    async getReleaseNotes(): Promise<ElectronBridgeAppUpdateReleaseNotes> {
        return {
            version: this.currentVersion,
            tagName: '',
            bodyMarkdown: '',
            htmlUrl: 'https://github.com/reinaldovm3/tvplayer',
            hasPrevious: false,
            hasNext: false,
        };
    }
}
