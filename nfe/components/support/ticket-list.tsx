import { closeTicketAction } from "@nbe/actions/support";
import { requireUser } from "@nbe/auth/session";
import { shortDate } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { listTickets, ticketRef, type TicketStatus } from "@nbe/services/tickets";

const DOT: Record<TicketStatus, string> = { open: "#D97706", progress: "#365BFF", done: "#16A34A" };
const TONE: Record<TicketStatus, string> = { open: "tone-warn", progress: "tone-info", done: "tone-ok" };

/** "My tickets": the person's tickets with their status, and Close for those still open. */
export async function TicketList() {
  const user = await requireUser();
  const { t, locale, num } = await getI18n();
  const tickets = await listTickets(user.id);
  return (
    <section className="tcard tcard--roomy gap-6">
      <div className="section-head section-head--split" style={{ alignItems: "center", marginBottom: 4 }}>
        <span className="eyebrow">{t.myTicketsT}</span>
        <span className="muted fs-12">{t.tkN(num(tickets.length))}</span>
      </div>
      {tickets.length === 0 ? <p className="muted fs-14">{t.emptyForNow}</p> : null}
      {tickets.map((ticket) => (
        <form key={ticket.id} action={closeTicketAction} className="line-item line-item--airy">
          <input type="hidden" name="id" value={ticket.id} />
          <span className="dot" style={{ background: DOT[ticket.status] }} />
          <span className="line-item__text">
            <strong className="ellipsis">{ticket.subject}</strong>
            <span className="muted fs-12">
              {ticketRef(ticket.id)} · {t.tkCats[ticket.category]} · {shortDate(ticket.created_at, locale)}
            </span>
          </span>
          <span className={`pill ${TONE[ticket.status]}`}>{t.tkStatus[ticket.status]}</span>
          {ticket.status !== "done" ? (
            <button type="submit" className="btn-2 btn--xs">
              {t.closeL}
            </button>
          ) : null}
        </form>
      ))}
    </section>
  );
}
