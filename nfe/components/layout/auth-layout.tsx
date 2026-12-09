import { redirect } from "next/navigation";
import { BrandMark, MARK_PIECES } from "@nfe/components/ui/brand-mark";
import { currentUser } from "@nbe/auth/session";
import { getI18n } from "@nbe/i18n/server";

// How far each mark piece drifts, and when it starts, in the hero animation.
const DRIFT = [
  ["-14px", "-18px"],
  ["16px", "-12px"],
  ["10px", "16px"],
  ["-16px", "14px"],
  ["14px", "18px"],
];

function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** Sign-in, sign-up and the account emails: a navy hero on one side and the form on the other. */
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await currentUser()) redirect("/overview");
  const { t } = await getI18n();

  return (
    <div className="auth">
      <aside className="auth__hero">
        <div className="auth__grid" aria-hidden="true" />
        <div className="orb orb--light" aria-hidden="true" />
        <div className="orb orb--violet" aria-hidden="true" />
        <div className="orb orb--ring" aria-hidden="true">
          <span />
        </div>
        <div className="auth__brand">
          <svg width="88" height="88" viewBox="0 0 256 256" fill="#FFFFFF" aria-hidden="true" style={{ overflow: "visible" }}>
            {MARK_PIECES.map((points, i) => (
              <polygon
                key={points}
                className="auth__piece"
                points={points}
                style={{ "--dx": DRIFT[i][0], "--dy": DRIFT[i][1], animationDelay: `${i * 0.4}s` } as React.CSSProperties}
              />
            ))}
          </svg>
          <span>NEURAVIC</span>
        </div>
        <div className="auth__pitch">
          <p className="auth__title">{t.heroTitle}</p>
          <p className="auth__sub">{t.heroSub}</p>
          <ul className="auth__features">
            {[t.f1, t.f2, t.f3].map((feature, i) => (
              <li key={feature} style={{ animationDelay: `${[0.5, 0.8, 1][i]}s` }}>
                <span className="auth__tick">
                  <Check />
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
        <span className="auth__rights">{t.footRights}</span>
      </aside>
      <main className="auth__main">
        <div className="auth__panel">
          <div className="auth__logo">
            <BrandMark size={28} />
            <span>NEURAVIC</span>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
