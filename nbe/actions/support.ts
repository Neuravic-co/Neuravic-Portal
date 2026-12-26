"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "../auth/session.ts";
import { idFrom, text, type FormState } from "../utils/form.ts";
import { getI18n } from "../i18n/server.ts";
import { closeTicket, createTicket, ticketRef, TICKET_CATEGORIES, TICKET_PRIORITIES, type TicketCategory, type TicketPriority } from "../services/tickets.ts";

export async function sendTicket(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const { t } = await getI18n();
  const values = {
    category: text(form, "category", 20),
    priority: text(form, "priority", 10),
    subject: text(form, "subject", 120),
    details: text(form, "details", 2000),
  };
  if (values.subject.length < 4) return { error: t.tkErr, values };
  const category = TICKET_CATEGORIES.includes(values.category as TicketCategory) ? (values.category as TicketCategory) : "other";
  const priority = TICKET_PRIORITIES.includes(values.priority as TicketPriority) ? (values.priority as TicketPriority) : "normal";
  const id = await createTicket(user.id, { category, priority, subject: values.subject, details: values.details });
  revalidatePath("/support", "layout");
  return { success: t.tkOk(ticketRef(id)) };
}

export async function closeTicketAction(form: FormData) {
  const user = await requireUser();
  await closeTicket(user.id, idFrom(form));
  revalidatePath("/support", "layout");
}
