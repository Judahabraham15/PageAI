import { app, BrowserWindow } from "electron";
import path from "path";
import { ipcMain } from "electron";

const isDev = !app.isPackaged;
const DEV_SERVER_URL =
  process.env.ELECTRON_RENDERER_URL || "http://localhost:5173";

let mainWindow: BrowserWindow | null = null;

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 1024,
    minHeight: 700,
    show: false, // avoids a white flash before content is ready
    backgroundColor: "#f6eee1",
    title: "Page.AI",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true, // keep this even under time pressure - zero extra effort, big security win
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.once("ready-to-show", () => {
    mainWindow?.show();
  });

  if (isDev) {
    await mainWindow.loadURL(DEV_SERVER_URL);
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    await mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

interface OllamaChatResponse {
  message: {
    role: string;
    content: string;
  };
}

console.log("[main] registering ask-gemma IPC handler"); // ← temporary debug log

ipcMain.handle("ask-gemma", async (_event, prompt: string) => {
  try {
    console.log("Sending prompt:", prompt);

    const res = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gemma4:e2b",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        stream: false,
      }),
    });

    console.log("Status:", res.status);

    const body = await res.text();

    console.log("BODY:");
    console.log(body);

    if (!res.ok) {
      throw new Error(body);
    }

    const data = JSON.parse(body);

    console.log("Parsed:", data);

    return data.message.content;
  } catch (err) {
    console.error(err);
    return "ERROR: " + String(err);
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});