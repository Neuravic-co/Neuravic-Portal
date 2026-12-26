import Link from "next/link";
import { Icon, ICONS } from "@nfe/components/ui/icon";
import { LogoTile } from "@nfe/components/ui/logo-tile";
import { ProgressRing } from "@nfe/components/ui/progress-ring";

export type Severity = "ok" | "warn" | "bad";

export type Access = {
  name: string;
  /** Days until it runs out; 0 or less means it has expired. */
  left: number;
  total: number;
  severity: Severity;
  dateLine: string;
  href: string;
  action: string;
  /** Show the lock instead of a brand logo. */
  password?: boolean;
};

const RING_COLOR: Record<Severity, string> = { bad: "#D92D20", warn: "#DC6803", ok: "var(--blue)" };

/** A password or tool licence, with a ring showing how much time is left. */
export function AccessCard({ item, unit, label, num }: { item: Access; unit: string; label: string; num: string }) {
  const color = RING_COLOR[item.severity];
  return (
    <div className="tcard tcard--row access">
      <ProgressRing size={72} fraction={item.left / item.total} color={color}>
        <strong style={{ fontSize: 18, color }}>{num}</strong>
      </ProgressRing>
      <div className="col gap-6 grow">
        <div className="access__name">
          {item.password ? (
            <span className="logo-tile logo-tile--xs" aria-hidden="true">
              <Icon d={ICONS.lock} size={16} color="#365BFF" width={2} />
            </span>
          ) : (
            <LogoTile name={item.name} size="xs" iconSize={16} />
          )}
          <strong className="ellipsis">{item.name}</strong>
        </div>
        <span className="muted fs-13">
          {num} {unit} · {item.dateLine}
        </span>
        <div className="chip-row">
          <span className={`pill tone-${item.severity}`}>{label}</span>
          {item.severity !== "ok" ? (
            <Link href={item.href} className="link-btn link-btn--sm">
              {item.action} →
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  );
}
