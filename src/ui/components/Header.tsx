import minimizeIcon from "@/assets/minimize.svg";
import maximizeIcon from "@/assets/maximize.svg";
import closeIcon from "@/assets/close.svg";

export function Header() {
  return (
    <header>
      <button
        id="minimize"
        onClick={() => window.electron.sendFrameAction("minimize")}
      >
        <img src={minimizeIcon} alt="Minimize" />
      </button>
      <button
        id="maximize"
        onClick={() => window.electron.sendFrameAction("maximize")}
      >
        <img src={maximizeIcon} alt="Maximize" />
      </button>
      <button
        id="close"
        onClick={() => window.electron.sendFrameAction("close")}
      >
        <img src={closeIcon} alt="Close" />
      </button>
    </header>
  );
}
