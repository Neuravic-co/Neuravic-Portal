"use server";

import { revalidatePath } from "next/cache";
import { canManage } from "../auth/roles.ts";
import { requireUser } from "../auth/session.ts";
import { text, type FormState } from "../utils/form.ts";
import { getI18n } from "../i18n/server.ts";
import { addTool, toolExists } from "../services/tools.ts";

const URL_PATTERN = /^https?:\/\/[^\s.]+\.[^\s]+$/;

export async function addToolAction(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const { t } = await getI18n();
  if (!canManage(user.role)) return { error: t.adminsAddTools };

  const values = {
    name: text(form, "name", 60),
    category: text(form, "category", 80),
    url: text(form, "url", 300),
    kind: form.get("kind") === "paid" ? "paid" : "open",
    group: form.get("group") === "other" ? "other" : "ai",
    licence: text(form, "licence", 60),
  } as const;
  if (!values.name) return { error: t.errName, values };
  if (await toolExists(values.name)) return { error: t.errToolExists, values };
  if (values.url && !URL_PATTERN.test(values.url)) return { error: t.errUrl, values };

  const category = values.category || (values.group === "ai" ? t.groupAi : t.groupOther);
  await addTool(
    {
      name: values.name,
      kind: values.kind,
      group: values.group,
      category_en: category,
      category_ar: category,
      licence: values.licence || (values.kind === "open" ? t.kindOpen : t.kindPaid),
      url: values.url,
    },
    user.id,
    new Date().toISOString().slice(0, 10),
  );
  revalidatePath("/tools", "layout");
  revalidatePath("/overview");
  return { success: t.okTool(values.name) };
}
