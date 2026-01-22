type Statistics = {
  cpuUsage: number;
  ramUsage: number;
  storageData: number;
  gpuUsage: number;
};

type StaticData = {
  totalStorage: number;
  cpuModel: string;
  totalMem: number;
  gpuModel: string;
};

type View = "CPU" | "RAM" | "Storage" | "GPU";

type FrameWindowAction = "minimize" | "maximize" | "close";

type EventPayloadMapping = {
  statistics: Statistics;
  getStaticData: StaticData;
  changeView: View;
  sendFrameAction: FrameWindowAction;
};

type UnsubscribeFunction = () => void;

interface Window {
  electron: {
    subscribeStatistics: (
      callback: (statistics: Statistics) => void
    ) => UnsubscribeFunction;
    getStaticData: () => Promise<StaticData>;
    subscribeChangeView: (
      callback: (view: View) => void
    ) => UnsubscribeFunction;
    sendFrameAction: (payload: FrameWindowAction) => void;
  };
}
