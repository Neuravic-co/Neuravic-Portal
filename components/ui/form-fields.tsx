"use client";

import { useState } from "react";
import { Icon, ICONS } from "@/components/ui/icon";
import { useI18n } from "@/lib/i18n/client";
import type { FormState } from "@/lib/form";

type Common = { label: string; name: string; state: FormState; hint?: string };

function describedBy(name: string, state: FormState, hint?: string) {
  const ids = [hint ? `${name}-hint` : "", state.fieldErrors?.[name] ? `${name}-error` : ""].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

function Messages({ name, state, hint }: Omit<Common, "label">) {
  return (
    <>
      {hint ? (
        <span className="field-hint" id={`${name}-hint`}>
          {hint}
        </span>
      ) : null}
      {state.fieldErrors?.[name] ? (
        <span className="field-error" id={`${name}-error`}>
          {state.fieldErrors[name]}
        </span>
      ) : null}
    </>
  );
}

const invalid = (name: string, state: FormState) => (state.fieldErrors?.[name] ? true : undefined);

export function TextField({
  label,
  name,
  state,
  hint,
  defaultValue = "",
  ...rest
}: Common & { defaultValue?: string } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "defaultValue">) {
  const value = state.values?.[name] ?? defaultValue;
  return (
    <label className="lbl">
      {label}
      {/* Remount with the returned value so a failed submit keeps what the person typed. */}
      <input key={value} name={name} className="fld" defaultValue={value} aria-invalid={invalid(name, state)} aria-describedby={describedBy(name, state, hint)} {...rest} />
      <Messages name={name} state={state} hint={hint} />
    </label>
  );
}

export function TextAreaField({ label, name, state, hint, defaultValue = "", ...rest }: Common & { defaultValue?: string } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name" | "defaultValue">) {
  const value = state.values?.[name] ?? defaultValue;
  return (
    <label className="lbl">
      {label}
      <textarea key={value} name={name} className="fld" maxLength={600} defaultValue={value} aria-invalid={invalid(name, state)} aria-describedby={describedBy(name, state, hint)} {...rest} />
      <Messages name={name} state={state} hint={hint} />
    </label>
  );
}

export function SelectField({
  label,
  name,
  state,
  hint,
  options,
  defaultValue = "",
  placeholder,
}: Common & { options: { id: string; label: string }[]; defaultValue?: string; placeholder?: string }) {
  const value = state.values?.[name] ?? defaultValue;
  return (
    <label className="lbl">
      {label}
      <select key={value} name={name} className="fld" defaultValue={value} aria-invalid={invalid(name, state)} aria-describedby={describedBy(name, state, hint)}>
        {placeholder !== undefined || !value ? (
          <option value="" disabled>
            {placeholder ?? "…"}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      <Messages name={name} state={state} hint={hint} />
    </label>
  );
}

const EYE = "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z";
const EYE_OFF = "M3 3l18 18 M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4 M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6 M9.9 9.9a3 3 0 0 0 4.2 4.2";

export function PasswordField({ label, name, state, hint, autoComplete }: Common & { autoComplete: string }) {
  const { t } = useI18n();
  const [visible, setVisible] = useState(false);
  return (
    <div className="lbl">
      <label htmlFor={name}>{label}</label>
      <div className="password">
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          className="fld"
          autoComplete={autoComplete}
          required
          aria-invalid={invalid(name, state)}
          aria-describedby={describedBy(name, state, hint)}
        />
        <button type="button" className="password__toggle" aria-label={visible ? t.hidePassword : t.showPassword} aria-pressed={visible} onClick={() => setVisible(!visible)}>
          <Icon d={visible ? EYE_OFF : EYE} />
        </button>
      </div>
      <Messages name={name} state={state} hint={hint} />
    </div>
  );
}

/** The message a form action sends back: an error, or a confirmation. */
export function FormAlert({ state }: { state: FormState }) {
  if (state.error) return <Notice tone="bad">{state.error}</Notice>;
  if (state.success) return <Notice tone="ok">{state.success}</Notice>;
  return null;
}

export function Notice({ tone, children }: { tone: "ok" | "bad" | "warn"; children: React.ReactNode }) {
  return (
    <p className={`notice notice--${tone}`} role={tone === "bad" ? "alert" : "status"}>
      <Icon d={tone === "ok" ? ICONS.check : "M12 8v5 M12 16h.01 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z"} />
      <span>{children}</span>
    </p>
  );
}

export function SubmitButton({ pending, children, className = "btn" }: { pending: boolean; children: React.ReactNode; className?: string }) {
  return (
    <button className={className} type="submit" disabled={pending} aria-busy={pending}>
      {children}
    </button>
  );
}
