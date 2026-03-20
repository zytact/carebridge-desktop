import { EventEmitter } from 'node:events';
import path from 'node:path';
import psList from 'ps-list';
import type { ViolationRecord } from '../../shared/proctoring';
import {
  collectActiveBrowserLabels,
  evaluateSingleBrowserPolicy,
} from './browser-policy';
import { ExtensionPolicyTracker } from './extension-policy';
import { BLACKLISTED_PROCESSES } from './blacklist';
import { WebsitePolicyTracker } from './website-policy';

const DEFAULT_POLL_INTERVAL_MS = 5000;

type RunningProcess = {
  pid: number;
  name: string;
  command: string;
};

type ProcessMonitorEvents = {
  detected: (violation: ViolationRecord) => void;
  cleared: (violation: ViolationRecord) => void;
  snapshot: (violations: ViolationRecord[]) => void;
};

export class ProcessMonitor {
  private readonly eventEmitter = new EventEmitter();
  private readonly pollIntervalMs: number;
  private readonly activeViolations = new Map<string, ViolationRecord>();
  private readonly extensionPolicyTracker = new ExtensionPolicyTracker();
  private readonly websitePolicyTracker = new WebsitePolicyTracker();
  private timer: NodeJS.Timeout | undefined;
  private isTickRunning = false;

  constructor(pollIntervalMs = DEFAULT_POLL_INTERVAL_MS) {
    this.pollIntervalMs = pollIntervalMs;
  }

  public start(): void {
    if (this.timer) {
      return;
    }

    void this.tick();
    this.timer = setInterval(() => {
      void this.tick();
    }, this.pollIntervalMs);
  }

  public stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  public getSnapshot(): ViolationRecord[] {
    return Array.from(this.activeViolations.values());
  }

  public on<EventName extends keyof ProcessMonitorEvents>(
    eventName: EventName,
    listener: ProcessMonitorEvents[EventName],
  ): () => void {
    this.eventEmitter.on(eventName, listener);
    return () => {
      this.eventEmitter.off(eventName, listener);
    };
  }

  public reportOpenUrls(urls: string[]): void {
    this.extensionPolicyTracker.markSignalReceived();
    this.websitePolicyTracker.setUrls(urls);

    if (!this.isTickRunning) {
      void this.tick();
    }
  }

  private async tick(): Promise<void> {
    if (this.isTickRunning) {
      return;
    }

    this.isTickRunning = true;

    try {
      const processes = await psList();
      const runningViolations = this.collectViolations(processes);

      this.syncViolations(runningViolations);
      this.emitSnapshot();
    } catch (error) {
      console.error('Process monitor tick failed', error);
    } finally {
      this.isTickRunning = false;
    }
  }

  private collectViolations(
    processes: Awaited<ReturnType<typeof psList>>,
  ): Map<string, ViolationRecord> {
    const violations = new Map<string, ViolationRecord>();
    const runningProcesses: RunningProcess[] = [];

    for (const process of processes) {
      const runningProcess: RunningProcess = {
        pid: process.pid,
        name: process.name,
        command: process.cmd ?? '',
      };
      runningProcesses.push(runningProcess);

      const violation = this.matchViolation(runningProcess);

      if (!violation) {
        continue;
      }

      const key = this.toViolationKey(
        violation.violationId,
        runningProcess.pid,
      );

      if (!violations.has(key)) {
        violations.set(key, violation);
      }
    }

    const browserPolicyViolation =
      evaluateSingleBrowserPolicy(runningProcesses);
    const activeBrowserLabels = collectActiveBrowserLabels(runningProcesses);
    const extensionPolicyViolation =
      this.extensionPolicyTracker.evaluate(activeBrowserLabels);

    if (browserPolicyViolation) {
      violations.set(
        browserPolicyViolation.violationId,
        browserPolicyViolation,
      );
    }

    if (extensionPolicyViolation) {
      violations.set(
        extensionPolicyViolation.violationId,
        extensionPolicyViolation,
      );
    }

    const websitePolicyViolation = this.websitePolicyTracker.evaluate();

    if (websitePolicyViolation) {
      violations.set(
        websitePolicyViolation.violationId,
        websitePolicyViolation,
      );
    }

    return violations;
  }

  private matchViolation(
    runningProcess: RunningProcess,
  ): ViolationRecord | undefined {
    const normalizedName = normalizeToken(runningProcess.name);
    const executableName = normalizeToken(path.parse(runningProcess.name).name);
    const normalizedCommand = normalizeToken(runningProcess.command);

    const matched = BLACKLISTED_PROCESSES.find((blacklisted) => {
      return blacklisted.aliases.some((alias) => {
        const normalizedAlias = normalizeToken(alias);

        return (
          normalizedName.includes(normalizedAlias) ||
          executableName.includes(normalizedAlias) ||
          normalizedCommand.includes(normalizedAlias)
        );
      });
    });

    if (!matched) {
      return undefined;
    }

    return {
      kind: 'process',
      violationId: matched.id,
      processName: matched.label,
      processId: runningProcess.pid,
      command: runningProcess.command,
      platform: globalThis.process.platform,
      detectedAt: new Date().toISOString(),
    };
  }

  private syncViolations(nextViolations: Map<string, ViolationRecord>): void {
    for (const [key, violation] of nextViolations.entries()) {
      if (this.activeViolations.has(key)) {
        continue;
      }

      this.activeViolations.set(key, violation);
      this.eventEmitter.emit('detected', violation);
    }

    for (const [key, violation] of this.activeViolations.entries()) {
      if (nextViolations.has(key)) {
        continue;
      }

      this.activeViolations.delete(key);
      this.eventEmitter.emit('cleared', violation);
    }
  }

  private emitSnapshot(): void {
    this.eventEmitter.emit('snapshot', this.getSnapshot());
  }

  private toViolationKey(violationId: string, pid: number): string {
    return `${violationId}:${pid}`;
  }
}

function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}
