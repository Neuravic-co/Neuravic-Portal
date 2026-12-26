/** A line icon drawn from one SVG path on a 24 grid, in the current text colour unless `color` is given. */
export function Icon({ d, size = 18, color = "currentColor", width = 1.8 }: { d: string; size?: number; color?: string; width?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={d} />
    </svg>
  );
}

/** Paths for the icons the portal uses, so each one has a name instead of a string of numbers. */
export const ICONS = {
  check: "M5 12.5l4.5 4.5L19 7.5",
  lock: "M7 11V8a5 5 0 0 1 10 0v3 M5 11h14v10H5z",
  grid: "M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z",
  laptop: "M5 6h14v9H5z M2 19h20",
  monitor: "M3 5h18v11H3z M8 20h8 M12 16v4",
  mouse: "M8 9a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0z M12 5v4",
  keyboard: "M3 7h18v10H3z M7 11h.01 M11 11h.01 M15 11h.01 M7 14h10",
  headset: "M4 14a8 8 0 0 1 16 0 M4 14v4h3v-5H4 M20 14v4h-3v-5h3",
  phone: "M8 3h8v18H8z M11 18h2",
  briefcase: "M4 8h16v12H4z M9 8V5h6v3",
  people: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M17 11a3 3 0 1 0 0-6 M3 20a6 6 0 0 1 12 0 M15 14a6 6 0 0 1 6 6",
  pin: "M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z M12 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  calendar: "M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4",
  shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12h6 M12 9v6",
  heart: "M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z",
  download: "M12 4v11 M7 10l5 5 5-5 M5 20h14",
  mapPin: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  wrench: "M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.1-.6-.6-2.1z",
  tiles: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  mobile: "M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2",
  mail: "M3 7l9 6 9-6M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  wifi: "M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5h.01",
  shieldPlain: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
} as const;

/** The icons in front of the quick fixes, in the order of the questions in the dictionary. */
export const FAQ_ICONS = [
  "M7 11V8a5 5 0 0 1 10 0v3 M5 11h14v10H5z",
  "M4 7l8-4 8 4v10l-8 4-8-4z M4 7l8 4 8-4 M12 11v10",
  "M3 6h18v12H3z M3 7l9 7 9-7",
  "M5 6h14v9H5z M2 19h20",
  "M4 17a8 8 0 1 1 16 0 M12 17l4-5",
  "M4 5h16v11H9l-5 4z",
];
