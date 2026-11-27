/** IPTVnator profile discovery/recovery is intentionally unavailable in this fork.
 * Keep the IPC contract so existing renderer startup remains compatible.
 * No filesystem, Chromium session, database or migration side effects.
 */
export async function recoverLegacyProfile(): Promise<void> {
    return undefined;
}
