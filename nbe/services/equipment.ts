import "server-only";
import { one, query } from "../../database/index.ts";

export type DeviceKind = "laptop" | "monitor" | "phone" | "keyboard" | "mouse" | "headset";
export type Device = { id: number; kind: DeviceKind; model: string; asset_tag: string; serial: string; assigned_on: string };
export type PhoneLine = { number: string; extension: string; carrier: string; plan: string; sim: string };
export type ToolAccess = { tool: string; granted_on: string; expires_on: string };

const DEVICE_ORDER = "CASE kind WHEN 'laptop' THEN 0 WHEN 'monitor' THEN 1 WHEN 'phone' THEN 2 WHEN 'keyboard' THEN 3 WHEN 'mouse' THEN 4 ELSE 5 END";

export function listDevices(userId: number) {
  return query<Device>(`SELECT id, kind, model, asset_tag, serial, assigned_on FROM devices WHERE user_id = $1 ORDER BY ${DEVICE_ORDER}, id`, [userId]);
}

export async function getPhoneLine(userId: number) {
  return (await one<PhoneLine>("SELECT number, extension, carrier, plan, sim FROM phone_lines WHERE user_id = $1", [userId])) ?? null;
}

/** Software the person has a time-limited account for, soonest to expire first. */
export function listToolAccess(userId: number) {
  return query<ToolAccess>("SELECT tool, granted_on, expires_on FROM tool_access WHERE user_id = $1 ORDER BY expires_on", [userId]);
}
