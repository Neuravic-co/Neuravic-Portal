"use client";

import { useEffect, useRef, useState } from "react";
import { signOut } from "@nbe/actions/auth";
import { setLanguage, setTheme } from "@nbe/actions/preferences";
import { LANGS, type Theme } from "@nbe/i18n";
import { useI18n } from "@nfe/i18n/provider";

/** The round initials button in the header, opening a menu for language, theme and signing out. */
export function AccountMenu({ name, email, initials, theme }: { name: string; email: string; initials: string; theme: Theme }) {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className="account" ref={root}>
      <button type="button" className="account__button" onClick={() => setOpen(!open)} aria-label={t.account} aria-expanded={open}>
        {initials}
      </button>
      {open ? (
        <div className="menu">
          <div>
            <strong>{name}</strong>
            <div className="muted">{email}</div>
          </div>
          <div className="col gap-8">
            <span className="muted">{t.language}</span>
            <div className="chip-row">
              {LANGS.map((option) => (
                <form key={option.id} action={setLanguage.bind(null, option.id)}>
                  <button type="submit" className="chip" aria-pressed={option.id === lang}>
                    {option.label}
                  </button>
                </form>
              ))}
            </div>
          </div>
          <div className="col gap-8">
            <span className="muted">{t.theme}</span>
            <div className="chip-row">
              {t.themeChips.map(([id, label]) => (
                <form key={id} action={setTheme.bind(null, id)}>
                  <button type="submit" className="chip" aria-pressed={id === theme}>
                    {label}
                  </button>
                </form>
              ))}
            </div>
          </div>
          <form action={signOut}>
            <button type="submit" className="btn-2" style={{ width: "100%" }}>
              {t.signOut}
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
