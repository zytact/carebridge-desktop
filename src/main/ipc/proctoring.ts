import { BrowserWindow, ipcMain } from 'electron';
import {
  proctoringChannels,
  type ProctoringUpdate,
  type ViolationRecord,
} from '../../shared/proctoring';
import { ProcessMonitor } from '../proctoring/process-monitor';

export function registerProctoringIpc(
  processMonitor: ProcessMonitor,
): () => void {
  const sendUpdate = (update: ProctoringUpdate): void => {
    for (const window of BrowserWindow.getAllWindows()) {
      window.webContents.send(proctoringChannels.updates, update);
    }
  };

  const unsubscribeDetected = processMonitor.on('detected', (violation) => {
    if (violation.kind === 'browser-policy') {
      console.warn('[proctoring] Browser policy violation', {
        violationId: violation.violationId,
        browsers: violation.browsers,
      });
    } else {
      console.warn('[proctoring] Blacklisted process detected', {
        violationId: violation.violationId,
        processName: violation.processName,
        pid: violation.processId,
      });
    }

    sendUpdate({
      type: 'detected',
      violations: [violation],
    });
  });

  const unsubscribeCleared = processMonitor.on('cleared', (violation) => {
    if (violation.kind === 'browser-policy') {
      console.info('[proctoring] Browser policy violation cleared', {
        violationId: violation.violationId,
      });
    } else {
      console.info('[proctoring] Blacklisted process cleared', {
        violationId: violation.violationId,
        processName: violation.processName,
        pid: violation.processId,
      });
    }

    sendUpdate({
      type: 'cleared',
      violations: [violation],
    });
  });

  const unsubscribeSnapshot = processMonitor.on('snapshot', (violations) => {
    sendUpdate({
      type: 'snapshot',
      violations,
    });
  });

  const handleSnapshot = (): ViolationRecord[] => {
    return processMonitor.getSnapshot();
  };

  ipcMain.handle(proctoringChannels.snapshot, handleSnapshot);

  return () => {
    unsubscribeDetected();
    unsubscribeCleared();
    unsubscribeSnapshot();
    ipcMain.removeHandler(proctoringChannels.snapshot);
  };
}
