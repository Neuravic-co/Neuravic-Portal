import "server-only";
import { one, query, run } from "../../database/index.ts";

export type ToolKind = "open" | "paid";
export type ToolGroup = "ai" | "other";
export type Tool = {
  id: number;
  name: string;
  kind: ToolKind;
  group: ToolGroup;
  category_en: string;
  category_ar: string;
  licence: string;
  url: string;
  added_on: string | null;
  added_by: number | null;
};

export function listTools() {
  return query<Tool>(
    `SELECT id, name, kind, tool_group AS "group", category_en, category_ar, licence, url, added_on, added_by
     FROM tools ORDER BY id`,
  );
}

export async function toolExists(name: string) {
  return Boolean(await one("SELECT 1 FROM tools WHERE lower(name) = lower($1)", [name]));
}

export async function addTool(tool: Omit<Tool, "id" | "added_on" | "added_by">, userId: number, addedOn: string) {
  await run(
    `INSERT INTO tools (name, kind, tool_group, category_en, category_ar, licence, url, added_on, added_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
    [tool.name, tool.kind, tool.group, tool.category_en, tool.category_ar, tool.licence, tool.url, addedOn, userId],
  );
}
