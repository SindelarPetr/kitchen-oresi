export type IconName =
  | "layout"
  | "materials"
  | "fixtures"
  | "view"
  | "guides"
  | "camera"
  | "close"
  | "chevron"
  | "reset"
  | "check"
  | "collapse";

const PATHS: Record<IconName, string> = {
  layout:
    "M4 4h7v7H4V4zm9 0h7v4h-7V4zM4 13h7v7H4v-7zm9 6v-9h7v9h-7z",
  materials:
    "M12 3 4 8v8l8 5 8-5V8l-8-5zm0 2.2 5.6 3.5L12 12.2 6.4 8.7 12 5.2zM6 10.4l5 3.1v6.2l-5-3.1v-6.2zm7 9.3v-6.2l5-3.1v6.2l-5 3.1z",
  fixtures:
    "M7 3h10v3H7V3zm1 5h8v13H8V8zm2 2v9h4V10h-4zM5 8h2v3H5V8zm12 0h2v3h-2V8z",
  view:
    "M12 6c-5 0-9 4.2-10 6 1 1.8 5 6 10 6s9-4.2 10-6c-1-1.8-5-6-10-6zm0 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6z",
  guides:
    "M4 5h16v2H4V5zm0 6h10v2H4v-2zm0 6h16v2H4v-2zm13-8 3 3-3 3v-2h-3v-2h3V9z",
  camera:
    "M9 5h6l1.5 2H20v12H4V7h3.5L9 5zm3 3.5A4.5 4.5 0 1 0 16.5 13 4.5 4.5 0 0 0 12 8.5z",
  close:
    "M6.2 5.1 12 10.9l5.8-5.8 1.1 1.1L13.1 12l5.8 5.8-1.1 1.1L12 13.1l-5.8 5.8-1.1-1.1L10.9 12 5.1 6.2z",
  chevron:
    "M7.4 9.2 12 13.8l4.6-4.6 1.1 1.1L12 16 6.3 10.3z",
  reset:
    "M12 5a7 7 0 1 1-6.3 4H8v2H3V6h2v2.1A9 9 0 1 0 12 3v2z",
  check:
    "M9.4 16.2 5 11.8l1.2-1.2 3.2 3.2 8.2-8.2L19 7l-9.6 9.2z",
  collapse:
    "M14 5h5v5h-2V8.4l-4.3 4.3-1.4-1.4L15.6 7H14V5zM5 14h2v1.6l4.3-4.3 1.4 1.4L8.4 17H10v2H5v-5z",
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
