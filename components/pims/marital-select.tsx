"use client";

import { useRef } from "react";
import { setMaritalStatus } from "@/actions/pims";
import { useI18n } from "@/lib/i18n/client";
import type { MaritalStatus } from "@/lib/services/profile";

/** The blue marital status tile: picking a value saves it straight away. */
export function MaritalSelect({ value }: { value: MaritalStatus }) {
  const { t } = useI18n();
  const form = useRef<HTMLFormElement>(null);
  const options: [MaritalStatus, string][] = [
    ["single", t.msSingle],
    ["engaged", t.msEngaged],
    ["married", t.msMarried],
  ];
  return (
    <form ref={form} action={setMaritalStatus} className="marital">
      <label className="col gap-2">
        <span className="marital__label">{t.maritalL}</span>
        <select name="status" defaultValue={value} onChange={() => form.current?.requestSubmit()}>
          {options.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}
