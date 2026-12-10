import "server-only";
import { one, query, run } from "../../database/index.ts";

export type TicketCategory = "access" | "hardware" | "software" | "network" | "security" | "other";
export type TicketPriority = "low" | "normal" | "urgent";
export type TicketStatus = "open" | "progress" | "done";
export const TICKET_CATEGORIES: TicketCategory[] = ["access", "hardware", "software", "network", "security", "other"];
export const TICKET_PRIORITIES: TicketPriority[] = ["low", "normal", "urgent"];

export type Ticket = { id: number; category: TicketCategory; priority: TicketPriority; subject: string; status: TicketStatus; created_at: string };

/** The person's tickets, newest first. */
export function listTickets(userId: number) {
  return query<Ticket>("SELECT id, category, priority, subject, status, created_at FROM tickets WHERE user_id = $1 ORDER BY id DESC", [userId]);
}

export async function createTicket(userId: number, ticket: { category: TicketCategory; priority: TicketPriority; subject: string; details: string }) {
  const row = await one<{ id: number }>(
    "INSERT INTO tickets (user_id, category, priority, subject, details) VALUES ($1, $2, $3, $4, $5) RETURNING id",
    [userId, ticket.category, ticket.priority, ticket.subject, ticket.details],
  );
  return row!.id;
}

/** Marks the person's own ticket resolved. */
export async function closeTicket(userId: number, ticketId: number) {
  await run("UPDATE tickets SET status = 'done' WHERE id = $1 AND user_id = $2", [ticketId, userId]);
}

export const ticketRef = (id: number) => `IT-${id}`;
