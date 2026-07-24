import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("api", {
  isElectron: true as const,
  askGemma: (prompt: string) => ipcRenderer.invoke("ask-gemma", prompt),
});