import { ringDash } from "@nbe/utils/format";

/** A ring that fills to `fraction` (0–1), with a label in the middle. */
export function ProgressRing({
  size,
  fraction,
  color,
  track = "var(--line)",
  children,
}: {
  size: number;
  fraction: number;
  color: string;
  track?: string;
  children?: React.ReactNode;
}) {
  return (
    <span className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="32" r="26" fill="none" stroke={track} strokeWidth="6" />
        <circle cx="32" cy="32" r="26" fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeDasharray={ringDash(fraction)} transform="rotate(-90 32 32)" />
      </svg>
      <span className="ring__label">{children}</span>
    </span>
  );
}
