import osUtils from "os-utils";
import fs from "fs";
import os from "os";
import si from "systeminformation";
import { BrowserWindow } from "electron";
import { ipcWebContentsSend } from "./util.js";
import { POLL_INTERVAL } from "./constants.js";

// Cache GPU info on first access (like os.cpus() caches CPU info)
let gpuCache: { model: string } | null = null;

function gpus(): { model: string } {
  if (!gpuCache) {
    return { model: "Loading..." };
  }
  return gpuCache;
}

// Initialize GPU cache at startup
(async () => {
  try {
    const graphics = await si.graphics();
    if (graphics.controllers && graphics.controllers.length > 0) {
      gpuCache = { model: graphics.controllers[0].model };
    } else {
      gpuCache = { model: "Unknown" };
    }
  } catch (error) {
    console.error("Error fetching GPU info:", error);
    gpuCache = { model: "Unknown" };
  }
})();

export function pollResources(mainWindow: BrowserWindow) {
  setInterval(async () => {
    const cpuUsage = await getCpuUsage();
    const ramUsage = getRamUsage();
    const storageData = getStorageData();
    const gpuUsage = await getGpuUsage();
    ipcWebContentsSend("statistics", mainWindow.webContents, {
      cpuUsage,
      ramUsage,
      storageData: storageData.usage,
      gpuUsage,
    });
  }, POLL_INTERVAL);
}

export function getStaticData() {
  const totalStorage = getStorageData().total;
  const cpuModel = os.cpus()[0].model;
  const totalMem = Math.floor(osUtils.totalmem() / 1024);
  const gpuModel = gpus().model;

  return {
    totalStorage,
    cpuModel,
    totalMem,
    gpuModel,
  };
}

function getCpuUsage(): Promise<number> {
  return new Promise((resolve) => {
    osUtils.cpuUsage(resolve);
  });
}

function getRamUsage(): number {
  return 1 - osUtils.freememPercentage();
}

async function getGpuUsage(): Promise<number> {
  try {
    const graphics = await si.graphics();
    if (graphics.controllers && graphics.controllers.length > 0) {
      const gpu = graphics.controllers[0];
      
      // Check if utilizationGpu is available (Linux mostly)
      if (gpu.utilizationGpu !== undefined && gpu.utilizationGpu !== null) {
        return gpu.utilizationGpu / 100;
      }
      
      // For NVIDIA GPUs on Windows, try nvidia-smi
      if (process.platform === "win32" && gpu.vendor?.includes("NVIDIA")) {
        try {
          const { execSync } = await import("child_process");
          const output = execSync(
            "nvidia-smi --query-gpu=utilization.gpu --format=csv,noheader,nounits",
            { encoding: "utf-8" }
          );
          const usage = parseInt(output.trim());
          return isNaN(usage) ? 0 : usage / 100;
        } catch (err) {
          console.error("nvidia-smi not available:", err);
        }
      }
    }
    return 0;
  } catch (error) {
    console.error("Error fetching GPU usage:", error);
    return 0;
  }
}

function getStorageData() {
  const stats = fs.statfsSync(process.platform === "win32" ? "C:\\" : "/");
  const total = stats.blocks * stats.bsize;
  const free = stats.bfree * stats.bsize;
  const used = total - free;

  return {
    total: Math.floor(total / (1024 * 1024 * 1024)), // in GB
    usage: used / total,
  };
}
