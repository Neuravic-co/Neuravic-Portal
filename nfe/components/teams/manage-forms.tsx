"use client";

import { useActionState } from "react";
import { addPersonAction, createTeamAction, movePersonAction } from "@nbe/actions/teams";
import { FormAlert } from "@nfe/components/ui/form-fields";
import { useI18n } from "@nfe/i18n/provider";
import type { FormState } from "@nbe/utils/form";

export type Option = { id: string; label: string };

function Select({ name, label, options, value }: { name: string; label: string; options: Option[]; value?: string }) {
  return (
    <label className="lbl">
      {label}
      <select name={name} className="fld" defaultValue={value}>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function CardHead({ mark, title }: { mark: string; title: string }) {
  return (
    <div className="manage-card__head">
      <span className="icon-tile icon-tile--xs manage-card__mark">{mark}</span>
      <strong>{title}</strong>
    </div>
  );
}

export function AddPersonForm({ teams }: { teams: Option[] }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(addPersonAction, {} as FormState);
  const v = state.values ?? {};
  return (
    <form key={state.success} action={action} className="tcard manage-card">
      <CardHead mark="+" title={t.addPerson} />
      <label className="lbl">
        {t.personName}
        <input name="name" className="fld" defaultValue={v.name} maxLength={120} />
      </label>
      <label className="lbl">
        {t.personEmail}
        <input name="email" type="email" className="fld" placeholder="you@company.com" defaultValue={v.email} maxLength={200} />
      </label>
      <Select name="team" label={t.addToTeam} options={teams} value={v.team} />
      <FormAlert state={state} />
      <button type="submit" className="btn manage-card__submit" disabled={pending}>
        {t.addBtn}
      </button>
    </form>
  );
}

export function CreateTeamForm({ parents, people }: { parents: Option[]; people: Option[] }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(createTeamAction, {} as FormState);
  const v = state.values ?? {};
  return (
    <form key={state.success} action={action} className="tcard manage-card">
      <CardHead mark="▦" title={t.createTeam} />
      <label className="lbl">
        {t.teamName}
        <input name="name" className="fld" placeholder={t.teamNamePh} defaultValue={v.name} maxLength={60} />
      </label>
      <Select name="parent" label={t.parentTeam} options={parents} value={v.parent} />
      <Select name="lead" label={t.lead} options={people} value={v.lead} />
      <FormAlert state={state} />
      <button type="submit" className="btn manage-card__submit" disabled={pending}>
        {t.createBtn}
      </button>
    </form>
  );
}

export function MovePersonForm({ people, teams }: { people: Option[]; teams: Option[] }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(movePersonAction, {} as FormState);
  const v = state.values ?? {};
  return (
    <form key={state.success} action={action} className="tcard manage-card">
      <CardHead mark="⇄" title={t.movePerson} />
      <Select name="person" label={t.pickPerson} options={people} value={v.person} />
      <Select name="team" label={t.pickTeam} options={teams} value={v.team} />
      <FormAlert state={state} />
      <button type="submit" className="btn manage-card__submit" disabled={pending}>
        {t.moveBtn}
      </button>
    </form>
  );
}
