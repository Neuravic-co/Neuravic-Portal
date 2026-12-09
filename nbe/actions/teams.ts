"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { audit } from "../services/audit.ts";
import { createToken } from "../auth/email-tokens.ts";
import { isCompanyEmail } from "../auth/email-domains.ts";
import { canManage } from "../auth/roles.ts";
import { hashPassword, requireUser } from "../auth/session.ts";
import { OFFICES } from "../data/profile.ts";
import { mailEnabled, resetPasswordMessage, sendMail } from "../email/mail.ts";
import { EMAIL_PATTERN, text, type FormState } from "../utils/form.ts";
import { getI18n } from "../i18n/server.ts";
import { createPerson, createTeam, emailTaken, entityExists, getOrganisation, movePerson, teamExists, teamNameTaken } from "../services/teams.ts";

/** Only admins and managers change teams. */
async function requireManager() {
  const user = await requireUser();
  return canManage(user.role) ? user : null;
}

const teamIdFrom = (value: string) => {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && teamExists(id) ? id : null;
};

/** Adds a colleague to a team and emails them a link to set their password. */
export async function addPersonAction(_previous: FormState, form: FormData): Promise<FormState> {
  const { t } = await getI18n();
  const user = await requireManager();
  if (!user) return { error: t.cantAddNote };
  const values = { name: text(form, "name", 120), email: text(form, "email", 200).toLowerCase(), team: text(form, "team", 12) };
  if (values.name.length < 2) return { error: t.errName, values };
  if (!EMAIL_PATTERN.test(values.email)) return { error: t.errEmail, values };
  if (!isCompanyEmail(values.email)) return { error: t.errCompanyEmail, values };
  if (emailTaken(values.email)) return { error: t.errDup, values };

  const teamId = teamIdFrom(values.team);
  const id = createPerson({ name: values.name, email: values.email, office: OFFICES[0].id, teamId, passwordHash: await hashPassword(randomBytes(24).toString("base64url")) });
  audit(user, "person.added", values.email);
  if (mailEnabled()) {
    const message = resetPasswordMessage(values.name, createToken(id, "reset"));
    await sendMail(values.email, message.subject, message.text);
  }
  revalidatePath("/", "layout");
  const teamName = getOrganisation().teams.find((team) => team.id === teamId)?.name ?? t.noTeam;
  return { success: `${t.addedMsg(values.name)} → ${teamName}` };
}

/** Creates a team under an entity ("e3") or another team ("t7"), led by the chosen person. */
export async function createTeamAction(_previous: FormState, form: FormData): Promise<FormState> {
  const { t } = await getI18n();
  const user = await requireManager();
  if (!user) return { error: t.cantAddNote };
  const values = { name: text(form, "name", 60), parent: text(form, "parent", 12), lead: text(form, "lead", 12) };
  if (values.name.length < 2) return { error: t.errName, values };
  if (teamNameTaken(values.name)) return { error: t.errTeamExists, values };

  const parentId = values.parent.startsWith("t") ? teamIdFrom(values.parent.slice(1)) : null;
  const entity = values.parent.startsWith("e") ? Number(values.parent.slice(1)) : Number.NaN;
  const entityId = parentId === null && Number.isInteger(entity) && entityExists(entity) ? entity : null;
  const leadId = getOrganisation().people.some((p) => p.id === Number(values.lead)) ? Number(values.lead) : null;

  createTeam({ name: values.name, description: "", entityId, parentId, leadId }, user.id);
  audit(user, "team.created", values.name);
  revalidatePath("/", "layout");
  return { success: t.okTeam(values.name) };
}

/** Moves a person to another team, or out of every team when no team is chosen. */
export async function movePersonAction(_previous: FormState, form: FormData): Promise<FormState> {
  const { t } = await getI18n();
  const user = await requireManager();
  if (!user) return { error: t.cantAddNote };
  const values = { person: text(form, "person", 12), team: text(form, "team", 12) };
  const org = getOrganisation();
  const person = org.people.find((p) => p.id === Number(values.person));
  if (!person) return { error: t.errName, values };

  const teamId = teamIdFrom(values.team);
  const teamName = org.teams.find((team) => team.id === teamId)?.name ?? t.noTeam;
  if (person.team_id === teamId) return { error: t.alreadyIn(person.name, teamName), values };
  movePerson(person.id, teamId);
  audit(user, "person.moved", `${person.email} → ${teamName}`);
  revalidatePath("/", "layout");
  return { success: t.okMoved(person.name, teamName) };
}
