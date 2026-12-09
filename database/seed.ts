import type { DatabaseSync } from "node:sqlite";
import { SEED_BENEFITS, SEED_ENTITIES, SEED_TEAMS, SEED_TOOLS } from "./seed-data.ts";

const isEmpty = (database: DatabaseSync, table: string) =>
  (database.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get() as { count: number }).count === 0;

/**
 * Fills the catalogues (tools and benefits) and the company structure on a brand new database. Each part is only
 * written while its table is empty, so anything an admin has changed is never overwritten.
 */
export function seedReferenceData(database: DatabaseSync) {
  if (isEmpty(database, "tools")) {
    const insert = database.prepare(
      `INSERT INTO tools (name, kind, tool_group, category_en, category_ar, licence, url, added_on)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const tool of SEED_TOOLS) {
      insert.run(tool.name, tool.kind, tool.group, tool.category.en, tool.category.ar, tool.licence, tool.url, tool.addedOn ?? null);
    }
  }

  if (isEmpty(database, "benefits")) {
    const insert = database.prepare(
      `INSERT INTO benefits (category, partner, city, deal_en, deal_ar, text_en, text_ar, how_en, how_ar, added_on)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const b of SEED_BENEFITS) {
      insert.run(b.category, b.partner, b.city, b.deal.en, b.deal.ar, b.text.en, b.text.ar, b.howTo.en, b.howTo.ar, b.addedOn);
    }
  }

  if (isEmpty(database, "entities") && isEmpty(database, "teams")) {
    const addEntity = database.prepare("INSERT INTO entities (name, description) VALUES (?, ?)");
    const ids = new Map(SEED_ENTITIES.map((entity) => [entity.name, Number(addEntity.run(entity.name, entity.description).lastInsertRowid)]));
    const addTeam = database.prepare("INSERT INTO teams (entity_id, name, description) VALUES (?, ?, ?)");
    for (const team of SEED_TEAMS) addTeam.run(ids.get(team.entity) ?? null, team.name, team.description);
  }
}
