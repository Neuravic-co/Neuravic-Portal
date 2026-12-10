import type { Metadata } from "next";
import Link from "next/link";
import { AccessCard, type Access, type Severity } from "@nfe/components/overview/access-card";
import { LiveStatus } from "@nfe/components/overview/live-status";
import { DeviceIcon, deviceName } from "@nfe/components/ui/device-icon";
import { LogoTile } from "@nfe/components/ui/logo-tile";
import { requireUser } from "@nbe/auth/session";
import { upcomingHolidays } from "@nbe/rules/calendar";
import { daysUntil, longDate, shortDate, splitName, todayIso, toUtc } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { listBenefits } from "@nbe/services/benefits";
import { listDevices, listToolAccess } from "@nbe/services/equipment";
import { PASSWORD_MAX_AGE_DAYS, passwordDueOn } from "@nbe/services/profile";
import { listTools } from "@nbe/services/tools";

export const metadata: Metadata = { title: "Overview" };

/** A tool added this recently is marked "New". */
const FRESH_DAYS = 14;

function severity(left: number, warnAt: number): Severity {
  return left <= 0 ? "bad" : left <= warnAt ? "warn" : "ok";
}

export default async function OverviewPage() {
  const user = await requireUser();
  const { t, lang, locale, local, num } = await getI18n();
  const today = todayIso();
  const date = (iso: string) => shortDate(iso, locale);
  const dayMonth = (iso: string) => `${Number(iso.slice(8, 10))} ${t.monthsShort[Number(iso.slice(5, 7)) - 1]}`;

  // Account alerts and the access cards: the password first, then every tool licence, most urgent first.
  const alerts = [
    user.account_status === "blocked" ? { tone: "bad", label: t.sevBlocked, title: t.blockedT, text: t.blockedD } : null,
    user.account_status === "issue" ? { tone: "warn", label: t.sevIssue, title: t.issueT, text: t.issueD } : null,
  ].filter((alert) => alert !== null);

  const passwordDue = passwordDueOn(user);
  const access: Access[] = [
    {
      name: t.pwTitle,
      left: daysUntil(passwordDue),
      total: PASSWORD_MAX_AGE_DAYS,
      severity: severity(daysUntil(passwordDue), 60),
      dateLine: t.dueOn(date(passwordDue)),
      href: "/pims#security",
      action: t.fixPw,
      password: true,
    },
    ...(await listToolAccess(user.id)).map((grant) => {
      const left = daysUntil(grant.expires_on);
      return {
        name: grant.tool,
        left,
        total: Math.max(1, Math.round((toUtc(grant.expires_on) - toUtc(grant.granted_on)) / 86_400_000)),
        severity: severity(left, 14),
        dateLine: t.endsOn(date(grant.expires_on)),
        href: "/support/issues",
        action: t.renew,
      };
    }),
  ];
  const rank: Record<Severity, number> = { bad: 0, warn: 1, ok: 2 };
  access.sort((a, b) => rank[a.severity] - rank[b.severity]);
  const needCount = access.filter((item) => item.severity !== "ok").length + alerts.length;
  const sevLabel: Record<Severity, string> = { bad: t.sevExpired, warn: t.sevSoon, ok: t.sevOk };

  const devices = (await listDevices(user.id)).slice(0, 3);
  const holidays = upcomingHolidays(today);
  const [next, then] = holidays;
  const regionOf = (region: keyof typeof t.regionName) => t.regionName[region];

  const recent = (await listTools())
    .filter((tool) => tool.added_on)
    .sort((a, b) => (b.added_on ?? "").localeCompare(a.added_on ?? ""));
  const benefits = (await listBenefits())
    .sort((a, b) => b.added_on.localeCompare(a.added_on))
    .slice(0, 4);

  return (
    <div className="col gap-40">
      <div className="col gap-12">
        <p className="muted">{longDate(today, locale)}</p>
        <h1 className="greeting">
          {t.greet} <span>{splitName(user.full_name).first}</span>
        </h1>
      </div>

      <div className="row-wrap row-wrap--start gap-40">
        <div className="col main-col gap-40">
          <section className="col">
            <div className="section-head section-head--split">
              <div>
                <h2 className="h2">{t.alertsTitle}</h2>
                <p className="muted" style={{ marginTop: 4 }}>
                  {t.accessSub(needCount ? num(needCount) : 0)}
                </p>
              </div>
              <LiveStatus />
            </div>
            {alerts.map((alert) => (
              <div key={alert.title} className={`tcard tcard--row alert tone-${alert.tone}`}>
                <span className="pill alert__label">{alert.label}</span>
                <div className="alert__text">
                  <strong>{alert.title}</strong>
                  <div>{alert.text}</div>
                </div>
                <Link href="/support" className="btn-2">
                  {t.getHelp}
                </Link>
              </div>
            ))}
            <div className="grid access-grid">
              {access.map((item) => (
                <AccessCard key={item.name} item={item} unit={t.daysLeft} label={sevLabel[item.severity]} num={num(Math.max(item.left, 0))} />
              ))}
            </div>
          </section>

          <section className="col">
            <div>
              <h2 className="h2">{t.yourTools}</h2>
              <p className="muted" style={{ marginTop: 4 }}>
                {t.yourToolsSub}
              </p>
            </div>
            <div className="grid device-grid">
              {devices.map((device) => (
                <Link key={device.id} href="/pims/equipment" className="tcard gap-14">
                  <div className="section-head section-head--split" style={{ alignItems: "center" }}>
                    <DeviceIcon kind={device.kind} />
                    <span className="pill tone-ok">{t.assigned}</span>
                  </div>
                  <div>
                    <strong>{deviceName(t, device.kind)}</strong>
                    <div className="muted">{device.model}</div>
                  </div>
                </Link>
              ))}
              {devices.length === 0 ? <p className="empty">{t.emptyForNow}</p> : null}
            </div>
          </section>

          <section className="col gap-0">
            <h2 className="h2" style={{ marginBottom: 8 }}>
              {t.todo}
            </h2>
            {!user.bio.trim() ? (
              <div className="line-item line-item--roomy">
                <div className="line-item__text">
                  <strong>{t.todo1}</strong>
                  <div className="muted">{t.todo1d}</div>
                </div>
                <Link href="/pims" className="btn">
                  {t.complete}
                </Link>
              </div>
            ) : null}
            <div className="line-item line-item--roomy">
              <div className="line-item__text">
                <strong>{t.todo3}</strong>
                <div className="muted">{t.todo3d}</div>
              </div>
              <Link href="/support" className="btn-2">
                {t.getHelp}
              </Link>
            </div>
          </section>
        </div>

        <aside className="col side-col gap-20">
          {next ? (
            <section className="next-off navy-panel">
              <h2 className="next-off__title">{t.nextOff}</h2>
              <div className="next-off__date">{dayMonth(next.date)}</div>
              <div className="next-off__name">
                {next.name[lang]} · {regionOf(next.region)}
              </div>
              {then ? (
                <div className="next-off__then">{t.thenOn(dayMonth(then.date), `${then.name[lang]} · ${regionOf(then.region)}`)}</div>
              ) : null}
              <Link href="/calendar" className="next-off__button">
                {t.openCal}
              </Link>
            </section>
          ) : null}

          <section className="tcard gap-6">
            <div className="section-head section-head--split" style={{ alignItems: "center", marginBottom: 6 }}>
              <span className="eyebrow">{t.newToolsT}</span>
              <span className="pill">{num(recent.length)}</span>
            </div>
            {recent.slice(0, 4).map((tool) => (
              <a key={tool.id} href={tool.url} target="_blank" rel="noreferrer" className="line-item recent-tool">
                <LogoTile name={tool.name} size="md" iconSize={22} />
                <span className="line-item__text">
                  <strong>{tool.name}</strong>
                  <span className="muted fs-12 ellipsis">{local(tool, "category")}</span>
                </span>
                <span className="recent-tool__meta">
                  {daysUntil(tool.added_on!) > -FRESH_DAYS ? <span className="pill tone-ok recent-tool__new">{t.newL}</span> : null}
                  <span className="muted">{date(tool.added_on!)}</span>
                </span>
              </a>
            ))}
            {recent.length > 4 ? (
              <Link href="/tools/new" className="link-btn link-btn--sm fs-13" style={{ alignSelf: "flex-start", marginTop: 6 }}>
                {t.seeMore} (+{num(recent.length - 4)}) →
              </Link>
            ) : null}
            <Link href="/tools/new" className="btn-2" style={{ alignSelf: "flex-start", marginTop: 8 }}>
              + {t.addToolOv}
            </Link>
          </section>
        </aside>
      </div>

      <section className="col">
        <div className="section-head section-head--split">
          <h2 className="h2">{t.comingUp}</h2>
          <Link href="/calendar" className="link-btn">
            {t.seeAll} →
          </Link>
        </div>
        <div className="grid card-grid">
          {holidays.slice(0, 4).map((holiday) => (
            <div key={holiday.date} className="tcard gap-10">
              <span className="holiday-date">{dayMonth(holiday.date)}</span>
              <strong>{holiday.name[lang]}</strong>
              <span className="muted fs-14">
                {regionOf(holiday.region)}
                {holiday.days > 1 ? ` · ${num(holiday.days)} ${t.days}` : ""}
                {holiday.expected ? ` · ${t.expected}` : ""}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="col">
        <div className="section-head section-head--split">
          <h2 className="h2">{t.benefitsFor}</h2>
          <Link href="/benefits" className="link-btn">
            {t.seeAll} →
          </Link>
        </div>
        <div className="grid card-grid">
          {benefits.map((benefit) => (
            <Link key={benefit.id} href={`/benefits?category=${benefit.category}`} className="tcard gap-12">
              <div className="section-head section-head--split" style={{ alignItems: "center" }}>
                <LogoTile name={benefit.partner} size="lg" />
                <span className="deal">{local(benefit, "deal")}</span>
              </div>
              <div>
                <strong style={{ display: "block" }}>{benefit.partner}</strong>
                <span className="muted fs-13">{t.bcatName[benefit.category]}</span>
              </div>
              <span className="pill tone-ok" style={{ alignSelf: "flex-start" }}>
                {t.addedOn(date(benefit.added_on))}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
