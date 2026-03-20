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

  if (violation.kind === 'website-policy') {
    return `Unauthorized websites detected (${violation.unauthorizedUrls.length})`;
  }

  if (violation.kind === 'extension-policy') {
    return 'Extension heartbeat missing';
  }

  return `${violation.processName} (PID ${violation.processId})`;
}

function renderViolationMeta(violation: ViolationRecord): string {
  if (violation.kind === 'browser-policy') {
    return `Detected browsers: ${violation.browsers.join(', ')}`;
  }

  if (violation.kind === 'extension-policy') {
    return violation.message;
  }

  return `Detected at ${new Date(violation.detectedAt).toLocaleTimeString()}`;
}

function renderViolationTag(violation: ViolationRecord): string {
  if (violation.kind === 'website-policy') {
    return 'Website policy';
  }

  if (violation.kind === 'browser-policy') {
    return 'Browser policy';
  }

  if (violation.kind === 'extension-policy') {
    return 'Extension required';
  }

  return 'Process policy';
}

function renderWebsitePolicyDetails(violation: ViolationRecord): HTMLElement {
  const details = document.createElement('div');
  details.className = 'website-policy-details';

  if (violation.kind !== 'website-policy') {
    return details;
  }

  const allowedSection = document.createElement('div');
  allowedSection.className = 'website-policy-section';

  const allowedLabel = document.createElement('p');
  allowedLabel.className = 'website-policy-label';
  allowedLabel.textContent = 'Allowed website';

  const allowedUrl = document.createElement('p');
  allowedUrl.className = 'website-chip website-chip-allowed';
  allowedUrl.textContent = violation.allowedUrl;

  allowedSection.appendChild(allowedLabel);
  allowedSection.appendChild(allowedUrl);

  const unauthorizedSection = document.createElement('div');
  unauthorizedSection.className = 'website-policy-section';

  const unauthorizedLabel = document.createElement('p');
  unauthorizedLabel.className = 'website-policy-label';
  unauthorizedLabel.textContent = 'Unauthorized websites';

  const unauthorizedList = document.createElement('ul');
  unauthorizedList.className = 'website-chip-list';

  for (const unauthorizedUrl of violation.unauthorizedUrls) {
    const listItem = document.createElement('li');
    listItem.className = 'website-chip website-chip-blocked';
    listItem.textContent = unauthorizedUrl;
    unauthorizedList.appendChild(listItem);
  }

  unauthorizedSection.appendChild(unauthorizedLabel);
  unauthorizedSection.appendChild(unauthorizedList);

  details.appendChild(allowedSection);
  details.appendChild(unauthorizedSection);

  return details;
}

function renderExtensionPolicyDetails(violation: ViolationRecord): HTMLElement {
  const details = document.createElement('div');
  details.className = 'extension-policy-details';

  if (violation.kind !== 'extension-policy') {
    return details;
  }

  const warning = document.createElement('p');
  warning.className = 'extension-policy-warning';
  warning.textContent =
    'Warning: proctoring extension signal not detected from an active browser.';

  const hintList = document.createElement('ul');
  hintList.className = 'extension-policy-hints';

  const firstHint = document.createElement('li');
  firstHint.textContent =
    'Use the interview browser with the CareBridge extension installed and enabled.';

  const secondHint = document.createElement('li');
  secondHint.textContent =
    'If the extension is installed, refresh the interview tab to re-establish heartbeat.';

  hintList.appendChild(firstHint);
  hintList.appendChild(secondHint);

  details.appendChild(warning);
  details.appendChild(hintList);

  return details;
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
    status.textContent = 'No policy violations detected';

    const item = document.createElement('li');
    item.className = 'violation-empty';
    item.textContent =
      'System check is active. Keep this window open during the interview.';
    list.appendChild(item);
    return;
  }

  status.textContent = `${violations.length} policy violation${violations.length > 1 ? 's' : ''} detected`;

  for (const violation of violations) {
    const item = document.createElement('li');
    item.className = 'violation-item';

    const itemHeader = document.createElement('div');
    itemHeader.className = 'violation-header';

    const tag = document.createElement('span');
    tag.className = 'violation-tag';
    tag.textContent = renderViolationTag(violation);

    const title = document.createElement('p');
    title.className = 'violation-title';
    title.textContent = renderViolationTitle(violation);

    itemHeader.appendChild(tag);
    itemHeader.appendChild(title);

    const meta = document.createElement('p');
    meta.className = 'violation-meta';
    meta.textContent = renderViolationMeta(violation);

    item.appendChild(itemHeader);
    item.appendChild(meta);

    if (violation.kind === 'website-policy') {
      item.appendChild(renderWebsitePolicyDetails(violation));
    }

    if (violation.kind === 'extension-policy') {
      item.appendChild(renderExtensionPolicyDetails(violation));
    }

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
