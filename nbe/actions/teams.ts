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
import { EMAIL_PATTERN, parseId, text, type FormState } from "../utils/form.ts";
import { getI18n } from "../i18n/server.ts";
import { createPerson, createTeam, emailTaken, entityExists, getOrganisation, movePerson, teamExists, teamNameTaken } from "../services/teams.ts";

/** Only admins and managers change teams. */
async function requireManager() {
  const user = await requireUser();
  return canManage(user.role) ? user : null;
}

const teamIdFrom = async (value: string) => {
  const id = parseId(value);
  return id > 0 && (await teamExists(id)) ? id : null;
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
  if (await emailTaken(values.email)) return { error: t.errDup, values };

  const teamId = await teamIdFrom(values.team);
  const id = await createPerson({ name: values.name, email: values.email, office: OFFICES[0].id, teamId, passwordHash: await hashPassword(randomBytes(24).toString("base64url")) });
  await audit(user, "person.added", values.email);
  if (mailEnabled()) {
    const message = resetPasswordMessage(values.name, await createToken(id, "reset"));
    await sendMail(values.email, message.subject, message.text);
  }
  revalidatePath("/", "layout");
  const teamName = (await getOrganisation()).teams.find((team) => team.id === teamId)?.name ?? t.noTeam;
  return { success: `${t.addedMsg(values.name)} → ${teamName}` };
}

/** Creates a team under an entity ("e3") or another team ("t7"), led by the chosen person. */
export async function createTeamAction(_previous: FormState, form: FormData): Promise<FormState> {
  const { t } = await getI18n();
  const user = await requireManager();
  if (!user) return { error: t.cantAddNote };
  const values = { name: text(form, "name", 60), parent: text(form, "parent", 12), lead: text(form, "lead", 12) };
  if (values.name.length < 2) return { error: t.errName, values };
  if (await teamNameTaken(values.name)) return { error: t.errTeamExists, values };

  const parentId = values.parent.startsWith("t") ? await teamIdFrom(values.parent.slice(1)) : null;
  const entity = values.parent.startsWith("e") ? parseId(values.parent.slice(1)) : 0;
  const entityId = parentId === null && entity > 0 && (await entityExists(entity)) ? entity : null;
  const leadId = (await getOrganisation()).people.some((p) => p.id === Number(values.lead)) ? Number(values.lead) : null;

  await createTeam({ name: values.name, description: "", entityId, parentId, leadId }, user.id);
  await audit(user, "team.created", values.name);
  revalidatePath("/", "layout");
  return { success: t.okTeam(values.name) };
}

/** Moves a person to another team, or out of every team when no team is chosen. */
export async function movePersonAction(_previous: FormState, form: FormData): Promise<FormState> {
  const { t } = await getI18n();
  const user = await requireManager();
  if (!user) return { error: t.cantAddNote };
  const values = { person: text(form, "person", 12), team: text(form, "team", 12) };
  const org = await getOrganisation();
  const person = org.people.find((p) => p.id === Number(values.person));
  if (!person) return { error: t.errName, values };

  const teamId = await teamIdFrom(values.team);
  const teamName = org.teams.find((team) => team.id === teamId)?.name ?? t.noTeam;
  if (person.team_id === teamId) return { error: t.alreadyIn(person.name, teamName), values };
  await movePerson(person.id, teamId);
  await audit(user, "person.moved", `${person.email} → ${teamName}`);
  revalidatePath("/", "layout");
  return { success: t.okMoved(person.name, teamName) };
}
