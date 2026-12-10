import { Icon, ICONS } from "@nfe/components/ui/icon";
import { ProgressRing } from "@nfe/components/ui/progress-ring";
import { requireUser } from "@nbe/auth/session";
import { initials, shortDate } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { placementOf, profileComplete } from "@nbe/services/profile";

/** The navy profile banner at the top of every PIMS tab. */
export async function PimsHero() {
  const user = await requireUser();
  const { t, locale } = await getI18n();
  const { team } = await placementOf(user.id);
  const done = profileComplete(user);
  const office = t.offices[user.office as keyof typeof t.offices] ?? user.office;
  const facts = [
    [ICONS.briefcase, user.job_title],
    [ICONS.people, team],
    [ICONS.pin, office],
    [ICONS.calendar, `${t.joined} ${shortDate(user.start_date || user.created_at, locale)}`],
  ].filter(([, value]) => value);

  return (
    <div className="pims-hero navy-panel">
      <div className="grid-lines" aria-hidden="true" />
      <div className="pims-hero__avatar">
        <span>{initials(user.full_name)}</span>
      </div>
      <div className="col pims-hero__who">
        <span className="pims-hero__eyebrow">
          {t.pimsTitle} · {t.profileTitle}
        </span>
        <h1 className="pims-hero__name">{user.full_name}</h1>
        <div className="chip-row">
          {facts.map(([icon, value]) => (
            <span key={icon} className="pims-hero__fact">
              <Icon d={icon} size={14} color="#6F8BFF" width={2} />
              {value}
            </span>
          ))}
        </div>
      </div>
      <div className="pims-hero__progress">
        <ProgressRing size={76} fraction={done ? 1 : 0.88} color="#6F8BFF" track="#1A2140">
          <strong style={{ fontSize: 18 }}>{done ? "100%" : "88%"}</strong>
        </ProgressRing>
        <div className="col gap-2">
          <strong>{t.completeL}</strong>
          <span className="pims-hero__hint">{done ? t.profileDoneL : t.addBioHint}</span>
        </div>
      </div>
    </div>
  );
}
