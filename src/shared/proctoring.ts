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

export type ViolationRecord =
  | ProcessViolationRecord
  | BrowserPolicyViolationRecord;

export type ProctoringUpdate = {
  type: 'detected' | 'cleared' | 'snapshot';
  violations: ViolationRecord[];
};

export const proctoringChannels = {
  updates: 'proctoring:updates',
  snapshot: 'proctoring:get-snapshot',
};
