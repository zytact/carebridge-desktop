export type ViolationRecord = {
  violationId: string;
  processName: string;
  processId: number;
  command: string;
  platform: string;
  detectedAt: string;
};

export type ProctoringUpdate = {
  type: 'detected' | 'cleared' | 'snapshot';
  violations: ViolationRecord[];
};

export const proctoringChannels = {
  updates: 'proctoring:updates',
  snapshot: 'proctoring:get-snapshot',
};
