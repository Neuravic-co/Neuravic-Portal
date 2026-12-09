import { cancelLeave, decideLeaveAction } from "@nbe/actions/leaves";
import { shortDate } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { LEAVE_COLOR } from "@nbe/rules/leave-rules";
import type { LeaveRequest } from "@nbe/services/leaves";

const STATUS_TONE = { approved: "tone-ok", rejected: "tone-bad", pending: "tone-warn" } as const;

/**
 * One leave request. The person's own can be cancelled; someone else's (shown to their approver) can be approved or
 * rejected.
 */
export async function LeaveRow({ request, review = false, showCertificate = false }: { request: LeaveRequest; review?: boolean; showCertificate?: boolean }) {
  const { t, num, locale } = await getI18n();
  const first = request.days[0];
  const last = request.days.at(-1);
  const range = first === last ? shortDate(first, locale) : `${shortDate(first, locale)} – ${shortDate(last, locale)}`;
  const amount = request.part !== "full" ? t.halfDay : request.amount === 1 ? t.oneDay : `${num(request.amount)} ${t.daysWord}`;
  const certificate = request.certificate ? t.certAttached : t.noCert;

  return (
    <div className="line-item line-item--roomy">
      {showCertificate ? null : <span className="swatch" style={{ background: LEAVE_COLOR[request.type] }} />}
      <span className="line-item__text">
        <strong>{review ? `${request.person} · ${t.leaveName[request.type]}` : showCertificate ? range : t.leaveName[request.type]}</strong>
        <span className="muted fs-13">{showCertificate ? `${amount} · ${certificate}` : `${range} · ${amount}`}</span>
      </span>
      <span className={`pill ${STATUS_TONE[request.status]}`}>{t.statusName[request.status]}</span>
      {review ? (
        <form action={decideLeaveAction} className="leave-actions">
          <input type="hidden" name="id" value={request.id} />
          <button type="submit" name="decision" value="approved" className="btn btn--xs">
            {t.approveL}
          </button>
          <button type="submit" name="decision" value="rejected" className="btn-2 btn--xs">
            {t.rejectL}
          </button>
        </form>
      ) : showCertificate ? null : (
        <form action={cancelLeave}>
          <input type="hidden" name="id" value={request.id} />
          <button type="submit" className="btn-2 btn--xs">
            {t.cancelL}
          </button>
        </form>
      )}
    </div>
  );
}
