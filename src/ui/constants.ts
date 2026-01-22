export const COLOR_MAP = {
  CPU: {
    fill: "#4fb2c4",
    stroke: "#5DD4EE",
  },
  RAM: {
    fill: "#D58A0A",
    stroke: "#EEC75D",
  },
  Storage: {
    fill: "#9CC34C",
    stroke: "#C7EE5D",
  },
  GPU: {
    fill: "#B84CE0",
    stroke: "#E75DEB",
  },
} as const;

export type ViewType = keyof typeof COLOR_MAP;
