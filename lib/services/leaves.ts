import "server-only";
import { db, plain } from "../db/index.ts";

export type LeaveType = "annual" | "sick" | "casual" | "emergency" | "unpaid" | "wfh";
export type LeavePart = "full" | "am" | "pm";
export type LeaveStatus = "pending" | "approved" | "rejected";

/** Days a year for each leave type; 0 means no fixed limit. */
export const LEAVE_ALLOWANCE: Record<LeaveType, number> = { annual: 21, sick: 14, casual: 6, emergency: 3, unpaid: 0, wfh: 0 };
export const LEAVE_TYPES = Object.keys(LEAVE_ALLOWANCE) as LeaveType[];

export type LeaveRequest = {
  id: number;
  user_id: number;
  person: string;
  type: LeaveType;
  part: LeavePart;
  days: string[];
  amount: number;
  note: string;
  certificate: string;
  status: LeaveStatus;
};

type Row = Omit<LeaveRequest, "days"> & { days: string };
const toRequest = (row: Row): LeaveRequest => ({ ...row, days: JSON.parse(row.days) as string[] });

const SELECT = `SELECT r.id, r.user_id, u.full_name AS person, r.type, r.part, r.days, r.amount, r.note, r.certificate, r.status
                FROM leave_requests r JOIN users u ON u.id = r.user_id`;

/** The person's own requests, oldest first. */
export function listLeaves(userId: number) {
  return plain<Row>(db().prepare(`${SELECT} WHERE r.user_id = ? ORDER BY r.id`).all(userId)).map(toRequest);
}

/**
 * Other people's requests waiting for this approver: everyone's for an admin, the members of the teams they lead for a
 * manager, none for anyone else.
 */
export function listPendingFor(approver: { id: number; role: string }) {
  if (approver.role === "admin") {
    return plain<Row>(db().prepare(`${SELECT} WHERE r.status = 'pending' AND r.user_id != ? ORDER BY r.id`).all(approver.id)).map(toRequest);
  }
  if (approver.role !== "manager") return [];
  return plain<Row>(
    db()
      .prepare(
        `${SELECT} WHERE r.status = 'pending' AND r.user_id != ? AND r.user_id IN (
           SELECT m.user_id FROM team_members m JOIN teams t ON t.id = m.team_id WHERE t.lead_id = ?)
         ORDER BY r.id`,
      )
      .all(approver.id, approver.id),
  ).map(toRequest);
}

export function createLeave(userId: number, request: Pick<LeaveRequest, "type" | "part" | "days" | "amount" | "note" | "certificate" | "status">) {
  db()
    .prepare("INSERT INTO leave_requests (user_id, type, part, days, amount, note, certificate, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run(userId, request.type, request.part, JSON.stringify(request.days), request.amount, request.note, request.certificate, request.status);
}

export function findLeave(id: number) {
  const row = db().prepare(`${SELECT} WHERE r.id = ?`).get(id) as Row | undefined;
  return row ? toRequest({ ...row }) : null;
}

export function decideLeave(id: number, status: "approved" | "rejected", deciderId: number) {
  db().prepare("UPDATE leave_requests SET status = ?, decided_by = ? WHERE id = ? AND status = 'pending'").run(status, deciderId, id);
}

export function deleteLeave(id: number) {
  db().prepare("DELETE FROM leave_requests WHERE id = ?").run(id);
}
