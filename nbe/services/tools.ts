import "server-only";
import { db, plain } from "../../database/index.ts";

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
  return plain<Tool>(
    db()
      .prepare(
        `SELECT id, name, kind, tool_group AS "group", category_en, category_ar, licence, url, added_on, added_by
         FROM tools ORDER BY id`,
      )
      .all(),
  );
}

export function toolExists(name: string) {
  return Boolean(db().prepare("SELECT 1 FROM tools WHERE name = ? COLLATE NOCASE").get(name));
}

export function addTool(tool: Omit<Tool, "id" | "added_on" | "added_by">, userId: number, addedOn: string) {
  db()
    .prepare(
      `INSERT INTO tools (name, kind, tool_group, category_en, category_ar, licence, url, added_on, added_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(tool.name, tool.kind, tool.group, tool.category_en, tool.category_ar, tool.licence, tool.url, addedOn, userId);
}
