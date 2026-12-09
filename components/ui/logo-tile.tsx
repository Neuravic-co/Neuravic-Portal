import { logoFor } from "@/lib/data/brand-logos";

type Size = "xs" | "sm" | "md" | "lg" | "default";

/**
 * A white tile with the brand's logo, or its first letter when there is none. The logo is drawn on the server, so no
 * icon data reaches the browser beyond the paths on screen.
 */
export function LogoTile({ name, size = "default", iconSize = 26, className = "" }: { name: string; size?: Size; iconSize?: number; className?: string }) {
  const logo = logoFor(name);
  return (
    <span className={`logo-tile${size === "default" ? "" : ` logo-tile--${size}`} ${className}`.trim()} aria-hidden="true">
      {logo ? (
        <svg viewBox="0 0 24 24" width={iconSize} height={iconSize} focusable="false">
          <path d={logo.path} fill={`#${logo.hex}`} />
        </svg>
      ) : (
        name[0]?.toUpperCase()
      )}
    </span>
  );
}
