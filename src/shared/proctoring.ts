export type ProcessViolationRecord = {
  kind: 'process';
  violationId: string;
  processName: string;
  processId: number;
  command: string;
  platform: string;
  detectedAt: string;
};

export type BrowserPolicyViolationRecord = {
  kind: 'browser-policy';
  violationId: 'multiple_browsers_detected';
  processName: 'Multiple browsers detected';
  processId: 0;
  command: string;
  platform: string;
  detectedAt: string;
  browsers: string[];
};

export type WebsitePolicyViolationRecord = {
  kind: 'website-policy';
  violationId: 'unauthorized_website_detected';
  processName: 'Unauthorized websites detected';
  processId: 0;
  command: string;
  platform: string;
  detectedAt: string;
  allowedUrl: string;
  unauthorizedUrls: string[];
};

export type ExtensionPolicyViolationRecord = {
  kind: 'extension-policy';
  violationId: 'browser_open_without_extension_signal';
  processName: 'Browser open without extension signal';
  processId: 0;
  command: string;
  platform: string;
  detectedAt: string;
  message: string;
  heartbeatTimeoutMs: number;
};

export type ViolationRecord =
  | ProcessViolationRecord
  | BrowserPolicyViolationRecord
  | WebsitePolicyViolationRecord
  | ExtensionPolicyViolationRecord;

export type ProctoringUpdate = {
  type: 'detected' | 'cleared' | 'snapshot';
  violations: ViolationRecord[];
};

export const proctoringChannels = {
  updates: 'proctoring:updates',
  snapshot: 'proctoring:get-snapshot',
};
