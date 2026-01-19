import { app, BrowserWindow, Menu } from "electron";
import path from "path";
import { ipcMainHandle, isDev } from "./util.js";
import { pollResources, getStaticData } from "./resourceManager.js";
import { getPreloadPath, getUIPath } from "./pathResolver.js";
import { createTray } from "./tray.js";
import { createMenu } from "./menu.js";
import { setupWindowBehavior } from "./windowManager.js";
import { WINDOW_CONFIG, DEV_SERVER_URL } from "./constants.js";

Menu.setApplicationMenu(null);

app.on("ready", () => {
  const mainWindow = new BrowserWindow({
    webPreferences: {
      preload: getPreloadPath(),
    },
    ...WINDOW_CONFIG,
  });
  if (isDev()) {
    console.log("Running in development mode");
    mainWindow.loadURL(DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(getUIPath()));
  }

  pollResources(mainWindow);

  ipcMainHandle("getStaticData", () => {
    return getStaticData();
  });

  setupWindowBehavior(mainWindow);
  createTray(mainWindow);
  createMenu(mainWindow);
});