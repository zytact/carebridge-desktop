/**
 * This file will automatically be loaded by vite and run in the "renderer" context.
 * To learn more about the differences between the "main" and the "renderer" context in
 * Electron, visit:
 *
 * https://electronjs.org/docs/tutorial/process-model
 *
 * By default, Node.js integration in this file is disabled. When enabling Node.js integration
 * in a renderer process, please be aware of potential security implications. You can read
 * more about security risks here:
 *
 * https://electronjs.org/docs/tutorial/security
 *
 * To enable Node.js integration in this file, open up `main.ts` and enable the `nodeIntegration`
 * flag:
 *
 * ```
 *  // Create the browser window.
 *  mainWindow = new BrowserWindow({
 *    width: 800,
 *    height: 600,
 *    webPreferences: {
 *      nodeIntegration: true
 *    }
 *  });
 * ```
 */

import './index.css';
import type { ProctoringUpdate, ViolationRecord } from './shared/proctoring';

const proctoring = window.proctoring;

const activeViolations = new Map<string, ViolationRecord>();

function toViolationKey(violation: ViolationRecord): string {
  return `${violation.violationId}:${violation.processId}`;
}

function renderViolationTitle(violation: ViolationRecord): string {
  if (violation.kind === 'browser-policy') {
    return `Multiple browser families detected (${violation.browsers.length})`;
  }

  return `${violation.processName} (PID ${violation.processId})`;
}

function renderViolationMeta(violation: ViolationRecord): string {
  if (violation.kind === 'browser-policy') {
    return `Detected browsers: ${violation.browsers.join(', ')}`;
  }

  return `Detected at ${new Date(violation.detectedAt).toLocaleTimeString()}`;
}

function render(): void {
  const list = document.getElementById('violations-list');
  const status = document.getElementById('status-text');

  if (!list || !status) {
    return;
  }

  list.innerHTML = '';

  const violations = Array.from(activeViolations.values()).sort((a, b) => {
    return new Date(b.detectedAt).getTime() - new Date(a.detectedAt).getTime();
  });

  if (violations.length === 0) {
    status.textContent = 'No blacklisted processes detected';

    const item = document.createElement('li');
    item.className = 'violation-empty';
    item.textContent =
      'System check is active. Keep this window open during the interview.';
    list.appendChild(item);
    return;
  }

  status.textContent = `${violations.length} blacklisted process${violations.length > 1 ? 'es' : ''} detected`;

  for (const violation of violations) {
    const item = document.createElement('li');
    item.className = 'violation-item';

    const title = document.createElement('p');
    title.className = 'violation-title';
    title.textContent = renderViolationTitle(violation);

    const meta = document.createElement('p');
    meta.className = 'violation-meta';
    meta.textContent = renderViolationMeta(violation);

    item.appendChild(title);
    item.appendChild(meta);

    list.appendChild(item);
  }
}

function applyUpdate(update: ProctoringUpdate): void {
  if (update.type === 'snapshot') {
    activeViolations.clear();
  }

  for (const violation of update.violations) {
    const key = toViolationKey(violation);

    if (update.type === 'cleared') {
      activeViolations.delete(key);
      continue;
    }

    activeViolations.set(key, violation);
  }

  render();
}

async function initializeProctoring(): Promise<void> {
  if (!proctoring) {
    return;
  }

  const initialViolations = await proctoring.getSnapshot();
  applyUpdate({
    type: 'snapshot',
    violations: initialViolations,
  });

  proctoring.subscribe((update) => {
    applyUpdate(update);
  });
}

void initializeProctoring();
