import type { ExtensionPolicyViolationRecord } from '../../shared/proctoring';

const EXTENSION_HEARTBEAT_TIMEOUT_MS = 15_000;

export class ExtensionPolicyTracker {
  private lastSignalAt: number | undefined;

  public markSignalReceived(atMs = Date.now()): void {
    this.lastSignalAt = atMs;
  }

  public evaluate(
    activeBrowserLabels: string[],
  ): ExtensionPolicyViolationRecord | undefined {
    if (activeBrowserLabels.length === 0) {
      return undefined;
    }

    const now = Date.now();
    const isHeartbeatMissing =
      this.lastSignalAt === undefined ||
      now - this.lastSignalAt > EXTENSION_HEARTBEAT_TIMEOUT_MS;

    if (!isHeartbeatMissing) {
      return undefined;
    }

    const browserList = activeBrowserLabels.join(', ');

    return {
      kind: 'extension-policy',
      violationId: 'browser_open_without_extension_signal',
      processName: 'Browser open without extension signal',
      processId: 0,
      command: browserList,
      platform: globalThis.process.platform,
      detectedAt: new Date().toISOString(),
      message:
        'A supported browser is running but no extension heartbeat was received. Ensure the browser used for proctoring has the Carebridge extension installed and enabled.',
      heartbeatTimeoutMs: EXTENSION_HEARTBEAT_TIMEOUT_MS,
    };
  }
}
