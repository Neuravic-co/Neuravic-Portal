import "server-only";
import { one, query, run } from "../../database/index.ts";
import type { LeavePart, LeaveStatus, LeaveType } from "../rules/leave-rules.ts";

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
export async function listLeaves(userId: number) {
  return (await query<Row>(`${SELECT} WHERE r.user_id = $1 ORDER BY r.id`, [userId])).map(toRequest);
}

/**
 * Other people's requests waiting for this approver: everyone's for an admin, the members of the teams they lead for a
 * manager, none for anyone else.
 */
export async function listPendingFor(approver: { id: number; role: string }) {
  if (approver.role === "admin") {
    return (await query<Row>(`${SELECT} WHERE r.status = 'pending' AND r.user_id != $1 ORDER BY r.id`, [approver.id])).map(toRequest);
  }
  if (approver.role !== "manager") return [];
  const rows = await query<Row>(
    `${SELECT} WHERE r.status = 'pending' AND r.user_id != $1 AND r.user_id IN (
       SELECT m.user_id FROM team_members m JOIN teams t ON t.id = m.team_id WHERE t.lead_id = $1)
     ORDER BY r.id`,
    [approver.id],
  );
  return rows.map(toRequest);
}

export async function createLeave(userId: number, request: Pick<LeaveRequest, "type" | "part" | "days" | "amount" | "note" | "certificate" | "status">) {
  await run(
    "INSERT INTO leave_requests (user_id, type, part, days, amount, note, certificate, status) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
    [userId, request.type, request.part, JSON.stringify(request.days), request.amount, request.note, request.certificate, request.status],
  );
}

export async function findLeave(id: number) {
  const row = await one<Row>(`${SELECT} WHERE r.id = $1`, [id]);
  return row ? toRequest(row) : null;
}

export async function decideLeave(id: number, status: "approved" | "rejected", deciderId: number) {
  await run("UPDATE leave_requests SET status = $1, decided_by = $2 WHERE id = $3 AND status = 'pending'", [status, deciderId, id]);
}

export async function deleteLeave(id: number) {
  await run("DELETE FROM leave_requests WHERE id = $1", [id]);
}
