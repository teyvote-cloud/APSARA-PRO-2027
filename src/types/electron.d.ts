export interface ElectronWindowAPI {
  isElectron: true;
  minimize: () => Promise<void>;
  toggleMaximize: () => Promise<boolean>;
  close: () => Promise<void>;
  isMaximized: () => Promise<boolean>;
  onMaximizeChanged: (callback: (isMaximized: boolean) => void) => () => void;
}

declare global {
  interface Window {
    electronWindow?: ElectronWindowAPI;
    /** Optional generic alias for custom Electron preload bridges */
    electronAPI?: Partial<ElectronWindowAPI>;
  }
}
