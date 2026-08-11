export type SocketId = "socket-single" | "socket-double" | "switch";

export type SocketDef = {
  id: SocketId;
  label: string;
  width: number;
  height: number;
  depth: number;
  defaultHeight: number;
};

export const SOCKETS: Record<SocketId, SocketDef> = {
  "socket-single": {
    id: "socket-single",
    label: "Single Socket",
    width: 86,
    height: 86,
    depth: 8,
    defaultHeight: 1100,
  },
  "socket-double": {
    id: "socket-double",
    label: "Double Socket",
    width: 146,
    height: 86,
    depth: 8,
    defaultHeight: 1100,
  },
  switch: {
    id: "switch",
    label: "Light Switch",
    width: 86,
    height: 86,
    depth: 8,
    defaultHeight: 1200,
  },
};
