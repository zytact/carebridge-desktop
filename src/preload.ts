import { contextBridge, ipcRenderer } from 'electron';
import {
  proctoringChannels,
  type ProctoringUpdate,
  type ViolationRecord,
} from './shared/proctoring';

const proctoringApi = {
  getSnapshot: async (): Promise<ViolationRecord[]> => {
    return ipcRenderer.invoke(proctoringChannels.snapshot) as Promise<
      ViolationRecord[]
    >;
  },
  subscribe: (listener: (update: ProctoringUpdate) => void): (() => void) => {
    const wrappedListener = (
      _event: Electron.IpcRendererEvent,
      update: ProctoringUpdate,
    ): void => {
      listener(update);
    };

    ipcRenderer.on(proctoringChannels.updates, wrappedListener);

    return () => {
      ipcRenderer.removeListener(proctoringChannels.updates, wrappedListener);
    };
  },
};

contextBridge.exposeInMainWorld('proctoring', proctoringApi);
