export type WindowTypeId = "casement-2" | "casement-1";

export type WindowType = {
  id: WindowTypeId;
  label: string;
  frameWidth: number;
  mullionWidth: number;
  mullions: "none" | "vertical" | "cross";
  sillProjection: number;
};

export const WINDOWS: Record<WindowTypeId, WindowType> = {
  "casement-2": {
    id: "casement-2",
    label: "Casement (2 panes)",
    frameWidth: 85,
    mullionWidth: 120,
    mullions: "vertical",
    sillProjection: 40,
  },
  "casement-1": {
    id: "casement-1",
    label: "Casement (1 pane)",
    frameWidth: 85,
    mullionWidth: 0,
    mullions: "none",
    sillProjection: 40,
  },
};
