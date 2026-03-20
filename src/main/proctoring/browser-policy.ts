import path from 'node:path';
import type { BrowserPolicyViolationRecord } from '../../shared/proctoring';
import { BROWSER_CATALOG } from './browser-catalog';

export type RunningProcess = {
  pid: number;
  name: string;
  command: string;
};

type BrowserMatch = {
  id: string;
  label: string;
};

const ELECTRON_PROCESS_ALIASES = [
  'electron',
  'carebridge-desktop',
  'carebridge desktop',
];

export function evaluateSingleBrowserPolicy(
  processes: RunningProcess[],
): BrowserPolicyViolationRecord | undefined {
  const activeBrowserLabels = collectActiveBrowserLabels(processes);

  if (activeBrowserLabels.length <= 1) {
    return undefined;
  }

  return {
    kind: 'browser-policy',
    violationId: 'multiple_browsers_detected',
    processName: 'Multiple browsers detected',
    processId: 0,
    command: activeBrowserLabels.join(', '),
    platform: globalThis.process.platform,
    detectedAt: new Date().toISOString(),
    browsers: activeBrowserLabels,
  };
}

export function collectActiveBrowserLabels(
  processes: RunningProcess[],
): string[] {
  const browserFamilies = new Map<string, BrowserMatch>();

  for (const process of processes) {
    if (isInternalElectronProcess(process)) {
      continue;
    }

    const matchedBrowser = matchBrowser(process);

    if (!matchedBrowser) {
      continue;
    }

    if (!browserFamilies.has(matchedBrowser.id)) {
      browserFamilies.set(matchedBrowser.id, matchedBrowser);
    }
  }

  return Array.from(browserFamilies.values())
    .map((browser) => browser.label)
    .sort();
}

function matchBrowser(process: RunningProcess): BrowserMatch | undefined {
  const normalizedName = normalizeToken(process.name);
  const executableName = normalizeToken(path.parse(process.name).name);
  const commandExecutable = normalizeToken(
    process.command.split(/\s+/u)[0] ?? '',
  );
  const commandExecutableBasename = normalizeToken(
    path.parse(commandExecutable).name,
  );

  const matchedDefinition = BROWSER_CATALOG.find((browserDefinition) => {
    const executableMatches = browserDefinition.executables.some(
      (executable) => {
        const normalizedExecutable = normalizeToken(
          path.parse(executable).name,
        );

        return (
          executableName === normalizedExecutable ||
          normalizedName === normalizedExecutable ||
          commandExecutableBasename === normalizedExecutable
        );
      },
    );

    if (executableMatches) {
      return true;
    }

    return browserDefinition.aliases.some((alias) => {
      const normalizedAlias = normalizeToken(alias);

      return containsWholeText(normalizedName, normalizedAlias);
    });
  });

  if (!matchedDefinition) {
    return undefined;
  }

  return {
    id: matchedDefinition.id,
    label: matchedDefinition.label,
  };
}

function isInternalElectronProcess(process: RunningProcess): boolean {
  const normalizedName = normalizeToken(process.name);
  const executableName = normalizeToken(path.parse(process.name).name);
  const normalizedCommand = normalizeToken(process.command);

  return ELECTRON_PROCESS_ALIASES.some((alias) => {
    const normalizedAlias = normalizeToken(alias);

    return (
      normalizedName.includes(normalizedAlias) ||
      executableName.includes(normalizedAlias) ||
      normalizedCommand.includes(normalizedAlias)
    );
  });
}

function normalizeToken(value: string): string {
  return value.trim().toLowerCase();
}

function containsWholeText(input: string, search: string): boolean {
  const escapedSearch = escapeRegex(search);
  const pattern = new RegExp(`(^|[^a-z0-9])${escapedSearch}([^a-z0-9]|$)`, 'u');

  return pattern.test(input);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&');
}
