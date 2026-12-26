import { holidayDays, isWeekend, workingDays } from "./calendar.ts";
import { addDays } from "../utils/format.ts";

/** Leave rules shared by the request forms (to preview a request) and the server actions (to check it). */

export type LeaveType = "annual" | "sick" | "casual" | "emergency" | "unpaid" | "wfh";
export type LeavePart = "full" | "am" | "pm";
export type LeaveStatus = "pending" | "approved" | "rejected";

/** Days a year for each leave type; 0 means no fixed limit. */
export const LEAVE_ALLOWANCE: Record<LeaveType, number> = { annual: 21, sick: 14, casual: 6, emergency: 3, unpaid: 0, wfh: 0 };
export const LEAVE_TYPES = Object.keys(LEAVE_ALLOWANCE) as LeaveType[];
export const LEAVE_PARTS: LeavePart[] = ["full", "am", "pm"];

export const LEAVE_COLOR: Record<LeaveType, string> = {
  annual: "#365BFF",
  sick: "#E11D48",
  casual: "#0F766E",
  emergency: "#D97706",
  unpaid: "#64748B",
  wfh: "#7C3AED",
};

/** Whether the leave is paid; working from home is neither. */
export const LEAVE_PAID: Record<LeaveType, boolean | null> = { annual: true, sick: true, casual: true, emergency: true, unpaid: false, wfh: null };

/** The longest request either form accepts, in working days. */
export const MAX_LEAVE_DAYS = 30;
export const MAX_SICK_DAYS = 14;

export type StartProblem = "weekend" | "holiday" | "taken" | "missing";

export type LeavePlan = {
  problem: StartProblem | null;
  days: string[];
  amount: number;
  /** The request would go over the yearly allowance. */
  over: boolean;
};

/**
 * The working days a request would take: weekends, public holidays and days already taken are skipped. `used` is what
 * the person has already taken (or asked for) of this type.
 */
export function planLeave(request: { type: LeaveType; part: LeavePart; start: string; count: number }, taken: Set<string>, used: number): LeavePlan {
  const { type, part, start } = request;
  const holidays = holidayDays();
  const problem: StartProblem | null = !/^\d{4}-\d{2}-\d{2}$/.test(start)
    ? "missing"
    : isWeekend(start)
      ? "weekend"
      : holidays.has(start)
        ? "holiday"
        : taken.has(start)
          ? "taken"
          : null;
  if (problem) return { problem, days: [], amount: 0, over: false };
  const count = part === "full" ? Math.max(1, Math.min(MAX_LEAVE_DAYS, Math.floor(request.count) || 1)) : 1;
  const days = workingDays(start, count, taken, holidays);
  const amount = part === "full" ? days.length : 0.5;
  const cap = LEAVE_ALLOWANCE[type];
  return { problem, days, amount, over: cap > 0 && used + amount > cap };
}

/** The first working day from `from` on that is not already taken. */
export function nextFreeDay(from: string, taken: Set<string>) {
  return workingDays(from, 1, taken)[0] ?? addDays(from, 1);
}

/** Days of each type taken or waiting for approval (rejected requests do not count). */
export function usedByType(requests: { type: LeaveType; amount: number; status: LeaveStatus }[]) {
  const used = Object.fromEntries(LEAVE_TYPES.map((type) => [type, 0])) as Record<LeaveType, number>;
  for (const request of requests) if (request.status !== "rejected") used[request.type] += request.amount;
  return used;
}

/** Every day the person has asked for, except in rejected requests. */
export const takenDays = (requests: { days: string[]; status: LeaveStatus }[]) =>
  new Set(requests.filter((request) => request.status !== "rejected").flatMap((request) => request.days));
