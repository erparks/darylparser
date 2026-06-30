import type { ElectronApi } from "../shared/electronApi";

declare global {
  interface Window {
    electronAPI: ElectronApi;
  }
}

export {};
