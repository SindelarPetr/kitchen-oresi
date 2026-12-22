export type IconName =
  | "kitchen"
  | "outlets"
  | "view"
  | "person"
  | "camera"
  | "close"
  | "reset";

const PATHS: Record<IconName, string> = {
  kitchen:
    "M4 4h7v7H4V4zm9 0h7v4h-7V4zM4 13h7v7H4v-7zm9 6v-9h7v9h-7z",
  outlets:
    "M8 3h2v5h4V3h2v5h2v4a6 6 0 0 1-5 5.900V21h-2v-3.100A6 6 0 0 1 6 12V8h2V3z",
  view:
    "M12 6c-5 0-9 4.2-10 6 1 1.8 5 6 10 6s9-4.2 10-6c-1-1.8-5-6-10-6zm0 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6z",
  person:
    "M12 2.500a3.250 3.250 0 1 1 0 6.500 3.250 3.250 0 0 1 0-6.500zM8 10h8a2 2 0 0 1 2 2v5h-2.250v5h-7.500v-5H6v-5a2 2 0 0 1 2-2z",
  camera:
    "M9 5h6l1.5 2H20v12H4V7h3.5L9 5zm3 3.5A4.5 4.5 0 1 0 16.5 13 4.5 4.5 0 0 0 12 8.5z",
  close:
    "M6.2 5.1 12 10.9l5.8-5.8 1.1 1.1L13.1 12l5.8 5.8-1.1 1.1L12 13.1l-5.8 5.8-1.1-1.1L10.9 12 5.1 6.2z",
  reset:
    "M12 5a7 7 0 1 1-6.3 4H8v2H3V6h2v2.1A9 9 0 1 0 12 3v2z",
};

type Props = {
  name: IconName;
  size?: number;
};

export const Icon = ({ name, size = 18 }: Props) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d={PATHS[name]} />
  </svg>
);
