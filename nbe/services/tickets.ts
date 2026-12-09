import "server-only";
import { db, plain } from "../../database/index.ts";

export type TicketCategory = "access" | "hardware" | "software" | "network" | "security" | "other";
export type TicketPriority = "low" | "normal" | "urgent";
export type TicketStatus = "open" | "progress" | "done";
export const TICKET_CATEGORIES: TicketCategory[] = ["access", "hardware", "software", "network", "security", "other"];
export const TICKET_PRIORITIES: TicketPriority[] = ["low", "normal", "urgent"];

export type Ticket = { id: number; category: TicketCategory; priority: TicketPriority; subject: string; status: TicketStatus; created_at: string };

/** The person's tickets, newest first. */
export function listTickets(userId: number) {
  return plain<Ticket>(
    db().prepare("SELECT id, category, priority, subject, status, created_at FROM tickets WHERE user_id = ? ORDER BY id DESC").all(userId),
  );
}

export function createTicket(userId: number, ticket: { category: TicketCategory; priority: TicketPriority; subject: string; details: string }) {
  const result = db()
    .prepare("INSERT INTO tickets (user_id, category, priority, subject, details) VALUES (?, ?, ?, ?, ?)")
    .run(userId, ticket.category, ticket.priority, ticket.subject, ticket.details);
  return Number(result.lastInsertRowid);
}

/** Marks the person's own ticket resolved. */
export function closeTicket(userId: number, ticketId: number) {
  db().prepare("UPDATE tickets SET status = 'done' WHERE id = ? AND user_id = ?").run(ticketId, userId);
}

export const ticketRef = (id: number) => `IT-${id}`;
