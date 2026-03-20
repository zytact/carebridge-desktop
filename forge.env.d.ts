/// <reference types="@electron-forge/plugin-vite/forge-vite-env" />

import type {
  ProctoringUpdate,
  ViolationRecord,
} from './src/shared/proctoring';

declare global {
  type ProctoringApi = {
    getSnapshot: () => Promise<ViolationRecord[]>;
    subscribe: (listener: (update: ProctoringUpdate) => void) => () => void;
  };

  interface Window {
    proctoring?: ProctoringApi;
  }
}

export {};
