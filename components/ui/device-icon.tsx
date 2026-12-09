import { Icon, ICONS } from "@/components/ui/icon";
import type { Dictionary } from "@/lib/i18n";
import type { DeviceKind } from "@/lib/services/equipment";

const PATHS: Record<DeviceKind, string> = {
  laptop: ICONS.laptop,
  monitor: ICONS.monitor,
  phone: ICONS.phone,
  keyboard: ICONS.keyboard,
  mouse: ICONS.mouse,
  headset: ICONS.headset,
};

export function deviceName(t: Dictionary, kind: DeviceKind) {
  const names: Record<DeviceKind, string> = { laptop: t.laptop, monitor: t.monitorL, phone: t.phoneL, keyboard: t.keyboard, mouse: t.mouse, headset: t.headsetL };
  return names[kind];
}

/** The line icon for a kind of device, in a tinted tile. */
export function DeviceIcon({ kind, size = "lg" }: { kind: DeviceKind; size?: "md" | "lg" }) {
  return (
    <span className={`icon-tile icon-tile--${size}`}>
      <Icon d={PATHS[kind]} size={size === "lg" ? 26 : 22} />
    </span>
  );
}
