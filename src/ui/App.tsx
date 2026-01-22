import { useEffect, useMemo, useState } from "react";

import { useStatistics } from "@/ui/hooks/useStatistics";
import { useStaticData } from "@/ui/hooks/useStaticData";
import { Chart } from "@/ui/Chart";
import { Header } from "@/ui/components/Header";
import { SelectOption } from "@/ui/components/SelectOption";

import "./App.css";

function App() {
  const staticData = useStaticData();
  const statistics = useStatistics(10);
  const [activeView, setActiveView] = useState<View>("CPU");
  const cpuUsages = useMemo(
    () => statistics.map((stat) => stat.cpuUsage),
    [statistics],
  );
  const ramUsages = useMemo(
    () => statistics.map((stat) => stat.ramUsage),
    [statistics],
  );
  const storageData = useMemo(
    () => statistics.map((stat) => stat.storageData),
    [statistics],
  );
  const gpuUsages = useMemo(
    () => statistics.map((stat) => stat.gpuUsage),
    [statistics],
  );
  const activeUsages = useMemo(() => {
    switch (activeView) {
      case "CPU":
        return cpuUsages;
      case "RAM":
        return ramUsages;
      case "Storage":
        return storageData;
      case "GPU":
        return gpuUsages;
    }
  }, [activeView, cpuUsages, ramUsages, storageData, gpuUsages]);

  useEffect(() => {
    window.electron.subscribeChangeView((view) => {
      setActiveView(view);
    });
  }, []);

  return (
    <div className="App">
      <Header />
      <div className="main">
        <div>
          <SelectOption
            title="CPU"
            view="CPU"
            subTitle={staticData?.cpuModel ?? ""}
            data={cpuUsages}
            onClick={() => setActiveView("CPU")}
          />
          <SelectOption
            title="RAM"
            view="RAM"
            subTitle={(staticData?.totalMem?.toString() ?? "") + "  GB"}
            data={ramUsages}
            onClick={() => setActiveView("RAM")}
          />
          <SelectOption
            title="Storage"
            view="Storage"
            subTitle={(staticData?.totalStorage?.toString() ?? "") + "  GB"}
            data={storageData}
            onClick={() => setActiveView("Storage")}
          />
          <SelectOption
            title="GPU"
            view="GPU"
            subTitle={staticData?.gpuModel ?? ""}
            data={gpuUsages}
            onClick={() => setActiveView("GPU")}
          />
        </div>
        <div className="mainGrid">
          <Chart
            selectedView={activeView}
            data={activeUsages}
            maxDataPoints={10}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
