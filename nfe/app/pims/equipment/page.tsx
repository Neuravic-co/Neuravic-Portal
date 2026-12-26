import type { Metadata } from "next";
import Link from "next/link";
import { CardTitle, Row } from "@nfe/components/pims/fact";
import { RequestEquipment } from "@nfe/components/pims/request-equipment";
import { DeviceIcon, deviceName } from "@nfe/components/ui/device-icon";
import { LogoTile } from "@nfe/components/ui/logo-tile";
import { requireUser } from "@nbe/auth/session";
import { daysUntil, shortDate } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { getPhoneLine, listDevices, listToolAccess } from "@nbe/services/equipment";

export const metadata: Metadata = { title: "Equipment" };

export default async function EquipmentPage() {
  const user = await requireUser();
  const { t, locale, num } = await getI18n();
  const devices = await listDevices(user.id);
  const phone = await getPhoneLine(user.id);
  const accounts = (await listToolAccess(user.id)).map((grant) => {
    const left = daysUntil(grant.expires_on);
    const [label, tone] = left <= 0 ? [t.sevExpired, "bad"] : left <= 14 ? [t.sevSoon, "warn"] : [t.ctActive, "ok"];
    return { ...grant, label, tone };
  });

  return (
    <div className="col gap-20">
      <div className="row-wrap row-wrap--stretch gap-12">
        <div className="figure">
          <div className="muted fs-12">{t.devicesN}</div>
          <strong>{num(devices.length)}</strong>
        </div>
        <div className="figure">
          <div className="muted fs-12">{t.accountsN}</div>
          <strong>{num(accounts.length)}</strong>
        </div>
        <div className="figure">
          <div className="muted fs-12">{t.phoneLineT}</div>
          <strong>{phone?.number ?? "—"}</strong>
        </div>
        <RequestEquipment>
          <Link href="/support/issues" className="btn-2">
            {t.reportBtn}
          </Link>
        </RequestEquipment>
      </div>

      <section className="tcard tcard--roomy gap-14">
        <div>
          <CardTitle>{t.myToolsT}</CardTitle>
          <p className="muted fs-14" style={{ marginTop: 4 }}>
            {t.myToolsSub}
          </p>
        </div>
        {devices.length === 0 ? <p className="empty">{t.emptyForNow}</p> : null}
        <div className="grid grid--3 gap-14 devices">
          {devices.map((device) => (
            <div key={device.id} className="device">
              <div className="tool__head">
                <DeviceIcon kind={device.kind} size="lg" />
                <div className="grow">
                  <strong>{deviceName(t, device.kind)}</strong>
                  <div className="muted fs-13">{device.model}</div>
                </div>
                <span className="pill tone-ok">{t.assigned}</span>
              </div>
              <div className="device__facts">
                <span className="muted">{t.assetL}</span>
                <strong className="mono">{device.asset_tag}</strong>
                <span className="muted">{t.serialL}</span>
                <span>{device.serial || "—"}</span>
                <span className="muted">{t.assignedOn}</span>
                <span>{shortDate(device.assigned_on, locale)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="row-wrap row-wrap--stretch">
        <section className="tcard tcard--roomy gap-6" style={{ flex: "1 1 320px" }}>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            {t.phoneLineT}
          </span>
          <Row label={t.numberL} value={phone?.number} />
          <Row label={t.extL} value={phone?.extension} />
          <Row label={t.carrierL} value={phone?.carrier} />
          <Row label={t.planL} value={phone?.plan} />
          <Row label={t.simL} value={phone?.sim} />
        </section>
        <section className="tcard tcard--roomy gap-6" style={{ flex: "999 1 520px" }}>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            {t.accountsT}
          </span>
          <div className="kv-grid">
            {accounts.map((account) => (
              <div key={account.tool} className="line-item line-item--airy">
                <LogoTile name={account.tool} size="sm" iconSize={18} />
                <span className="line-item__text">
                  <strong>{account.tool}</strong>
                  <span className="muted fs-12">
                    {t.untilL} {shortDate(account.expires_on, locale)}
                  </span>
                </span>
                <span className={`pill tone-${account.tone}`}>{account.label}</span>
              </div>
            ))}
          </div>
          {accounts.length === 0 ? <p className="empty">{t.emptyForNow}</p> : null}
        </section>
      </div>
    </div>
  );
}
