export {};

declare global {
  interface Window {
    api?: {
      isElectron: true;
      askGemma: (prompt: string) => Promise<string>;
    };
    electronAPI?: {
      clipboard: {
        readText: () => Promise<string>;
      };
      assistant: {
        onShown: (callback: () => void) => () => void;
        hide: () => void;
      };
      files: {
        selectPdf: () => Promise<{ name: string; path: string; dataUrl: string } | null>;
        readPdfText: (path: string) => Promise<string>;
      };
    };
  }
}
