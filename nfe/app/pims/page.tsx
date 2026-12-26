import type { Metadata } from "next";
import Link from "next/link";
import { BioForm } from "@nfe/components/pims/bio-form";
import { CardTitle, Fact, Row } from "@nfe/components/pims/fact";
import { PasswordForm } from "@nfe/components/pims/password-form";
import { Notice } from "@nfe/components/ui/form-fields";
import { Icon, ICONS } from "@nfe/components/ui/icon";
import { ProgressRing } from "@nfe/components/ui/progress-ring";
import { requireUser } from "@nbe/auth/session";
import { daysUntil, shortDate, splitName } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { familyOf } from "@nbe/services/family";
import { PASSWORD_MAX_AGE_DAYS, asMarital, passwordDueOn, placementOf } from "@nbe/services/profile";

export const metadata: Metadata = { title: "PIMS" };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ welcome?: string }> }) {
  const { welcome } = await searchParams;
  const user = await requireUser();
  const { t, locale, num } = await getI18n();
  const { first, second } = splitName(user.full_name);
  const { team, entity } = await placementOf(user.id);
  const office = t.offices[user.office as keyof typeof t.offices] ?? user.office;
  const status = asMarital(user.marital_status);
  const marital = { single: t.msSingle, engaged: t.msEngaged, married: t.msMarried }[status];
  const role = user.role === "admin" ? t.adminWord : user.role === "manager" ? t.roleManager : t.roleUser;
  const { members } = await familyOf(user, status);

  const due = passwordDueOn(user);
  const left = daysUntil(due);
  const pwColor = left <= 0 ? "#D92D20" : left <= 60 ? "#DC6803" : "var(--blue)";

  const familyLinks = [
    { href: "/pims/civil-status", icon: ICONS.people, label: t.maritalL, value: `${marital} · ${num(members.length - 1)} ${t.dependentsL}` },
    { href: "/pims/insurance", icon: ICONS.shield, label: t.medicalL, value: `${t.ctActive} · ${num(members.length)} ${t.membersT}` },
    { href: "/pims/insurance#life", icon: ICONS.heart, label: t.lifeL, value: `${t.ctActive} · ${t.beneficiariesT}` },
  ];

  return (
    <>
      {welcome ? <Notice tone="ok">{t.welcomeIn(first)}</Notice> : null}
      <div className="row-wrap row-wrap--start">
        <div className="col gap-20" style={{ flex: "999 1 580px" }}>
          <section className="tcard tcard--roomy gap-12">
            <CardTitle>{t.personalT}</CardTitle>
            <div className="grid grid--3 gap-10 facts">
              <Fact label={t.firstName} value={first} />
              <Fact label={t.secondName} value={second} />
              <Fact label={t.dobL} value={user.dob ? shortDate(user.dob, locale) : ""} />
              <Fact label={t.nationalityL} value={user.nationality} />
              <Fact label={t.maritalL} value={marital} />
              <Fact label={t.languagesL} value={user.languages} />
            </div>
          </section>
          <section className="tcard tcard--roomy gap-12">
            <CardTitle>{t.workT}</CardTitle>
            <div className="grid grid--3 gap-10 facts">
              <Fact label={t.jobWord} value={user.job_title} />
              <Fact label={t.team} value={team} />
              <Fact label={t.entityWord} value={entity} />
              <Fact label={t.office} value={office} />
              <Fact label={t.joined} value={shortDate(user.start_date || user.created_at, locale)} />
              <Fact label={t.empIdL} value={user.employee_id} />
              <Fact label={t.workEmail} value={user.email} />
              <Fact label={t.portalRole} value={role} />
              <Fact label={t.workPhoneL} value={user.work_phone} />
            </div>
          </section>
          <section className="tcard tcard--roomy gap-12">
            <CardTitle>{t.contactT}</CardTitle>
            <div className="kv-grid">
              <Row label={t.mobileL} value={user.phone} />
              <Row label={t.personalEmailL} value={user.personal_email} />
              <Row label={t.addressL} value={user.address} />
              <Row label={t.emergencyL} value={user.emergency_contact} />
            </div>
          </section>
          <section className="tcard tcard--roomy gap-12">
            <div>
              <h2 className="h2">{t.bioTitle}</h2>
              <p className="muted" style={{ marginTop: 4 }}>
                {t.bioHelp}
              </p>
            </div>
            <BioForm bio={user.bio} />
          </section>
        </div>

        <aside className="col gap-20" style={{ flex: "1 1 340px" }}>
          <section className="tcard tcard--roomy gap-10">
            <CardTitle>{t.familyInsT}</CardTitle>
            {familyLinks.map((link) => (
              <Link key={link.href} href={link.href} className="link-card">
                <span className="icon-tile icon-tile--sm">
                  <Icon d={link.icon} />
                </span>
                <span className="grow">
                  <span className="muted fs-12" style={{ display: "block" }}>
                    {link.label}
                  </span>
                  <strong className="fs-14">{link.value}</strong>
                </span>
                <span className="muted flip">›</span>
              </Link>
            ))}
          </section>
          <section id="security" className="tcard tcard--roomy gap-14">
            <CardTitle>{t.securityT}</CardTitle>
            <div className="chip-row gap-14" style={{ flexWrap: "nowrap" }}>
              <ProgressRing size={84} fraction={left / PASSWORD_MAX_AGE_DAYS} color={pwColor}>
                <strong style={{ fontSize: 22, color: pwColor }}>{num(Math.max(left, 0))}</strong>
                <span className="muted" style={{ fontSize: 10 }}>
                  {t.daysWord}
                </span>
              </ProgressRing>
              <div className="col gap-2">
                <strong>{t.pwTitle}</strong>
                <span className="muted fs-14">{t.dueOn(shortDate(due, locale))}</span>
              </div>
            </div>
            <p className="muted fs-14 lh">{left > 0 ? t.pwLeft(shortDate(due, locale), num(left)) : t.pwOver(shortDate(due, locale))}</p>
            <PasswordForm />
          </section>
        </aside>
      </div>
    </>
  );
}
