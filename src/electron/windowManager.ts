import { app, BrowserWindow } from "electron";
import { ipcMainOn } from "./util.js";

export function setupWindowBehavior(mainWindow: BrowserWindow) {
  handleCloseEvents(mainWindow);
  handleFrameActions(mainWindow);
}

export function handleFrameActions(mainWindow: BrowserWindow) {
  ipcMainOn("sendFrameAction", (action) => {
    switch (action) {
      case "minimize": 
        mainWindow.minimize();
        break;
      case "maximize":
        if (mainWindow.isMaximized()) {
          mainWindow.unmaximize();
        } else {
          mainWindow.maximize();
        }
        break;
      case "close":
        mainWindow.close();
        break;
    }
  });
}

function handleCloseEvents(mainWindow: BrowserWindow) {
  let willClose = false;

  mainWindow.on("close", (e) => {
    if (willClose) {
      return;
    }

    e.preventDefault();
    mainWindow.hide();
    if (app.dock) {
      app.dock.hide();
    }
  });

  app.on("before-quit", () => {
    willClose = true;
  });

  mainWindow.on("show", () => {
    willClose = false;
  });
}
