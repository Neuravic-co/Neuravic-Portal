import type { Metadata } from "next";
import { FixCard } from "@nfe/components/support/fix-card";
import { SupportHeader } from "@nfe/components/support/support-header";
import { TicketForm } from "@nfe/components/support/ticket-form";
import { TicketList } from "@nfe/components/support/ticket-list";
import { FAQ_ICONS } from "@nfe/components/ui/icon";
import { getI18n } from "@nbe/i18n/server";

export const metadata: Metadata = { title: "Issues" };

const PRIORITY_TONE = { low: "tone-quiet", normal: "tone-info", urgent: "tone-bad" } as const;
const FLOW_TONE = ["tone-amber", "tone-info", "tone-ok"];

export default async function IssuesPage() {
  const { t, num } = await getI18n();
  return (
    <div className="col gap-28">
      <SupportHeader current="issues" />

      <section className="col gap-14">
        <div className="section-head">
          <h2 className="h2">{t.quickFixes}</h2>
        </div>
        <div className="grid grid--3 gap-14 fix-grid">
          {t.faq.map(([question, answer], i) => (
            <FixCard key={question} icon={FAQ_ICONS[i % FAQ_ICONS.length]} question={question} answer={answer} />
          ))}
        </div>
      </section>

      <div className="row-wrap row-wrap--start">
        <section id="ticket" className="tcard tcard--spacious gap-16" style={{ flex: "1.3 1 460px" }}>
          <div className="col gap-4">
            <h2 className="h2">{t.ticketT}</h2>
            <p className="muted fs-14">{t.ticketSub}</p>
          </div>
          <TicketForm />
        </section>
        <aside className="col gap-20" style={{ flex: "1 1 320px" }}>
          <TicketList />
          <section className="tcard tcard--roomy gap-10">
            <span className="eyebrow">{t.prioGuideT}</span>
            {(["low", "normal", "urgent"] as const).map((id) => (
              <div key={id} className="priority-row">
                <span className={`pill ${PRIORITY_TONE[id]}`}>{t.prio[id]}</span>
                <span className="muted fs-13" style={{ lineHeight: 1.45 }}>
                  {t.prioD[id]}
                </span>
              </div>
            ))}
          </section>
        </aside>
      </div>

      <div className="row-wrap row-wrap--stretch">
        <section className="tcard tcard--spacious gap-16" style={{ flex: "1.4 1 460px" }}>
          <span className="eyebrow">{t.tkFlowT}</span>
          <div className="grid grid--3 gap-16 flow">
            {t.tkFlow.map(([title, text], i) => (
              <div key={title} className="col gap-8">
                <span className={`flow__n ${FLOW_TONE[i]}`}>{num(i + 1)}</span>
                <strong style={{ fontSize: 15 }}>{title}</strong>
                <span className="muted fs-13" style={{ lineHeight: 1.45 }}>
                  {text}
                </span>
              </div>
            ))}
          </div>
        </section>
        <section className="tcard tcard--spacious gap-12" style={{ flex: "1 1 320px" }}>
          <span className="eyebrow">{t.beforeAskT}</span>
          {t.beforeAsk.map((tip) => (
            <div key={tip} className="step">
              <span className="step__mark">✓</span>
              <span>{tip}</span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
