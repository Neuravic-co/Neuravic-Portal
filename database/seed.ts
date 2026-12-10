import type { ClientBase } from "pg";
import { SEED_BENEFITS, SEED_ENTITIES, SEED_TEAMS, SEED_TOOLS } from "./seed-data.ts";

async function isEmpty(client: ClientBase, table: "tools" | "benefits" | "entities" | "teams") {
  return (await client.query(`SELECT 1 FROM ${table} LIMIT 1`)).rows.length === 0;
}

/**
 * Fills the catalogues (tools and benefits) and the company structure on a brand new database. Each part is only
 * written while its table is empty, so anything an admin has changed is never overwritten.
 */
export async function seedReferenceData(client: ClientBase) {
  if (await isEmpty(client, "tools")) {
    for (const tool of SEED_TOOLS) {
      await client.query(
        `INSERT INTO tools (name, kind, tool_group, category_en, category_ar, licence, url, added_on)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [tool.name, tool.kind, tool.group, tool.category.en, tool.category.ar, tool.licence, tool.url, tool.addedOn ?? null],
      );
    }
  }

  if (await isEmpty(client, "benefits")) {
    for (const b of SEED_BENEFITS) {
      await client.query(
        `INSERT INTO benefits (category, partner, city, deal_en, deal_ar, text_en, text_ar, how_en, how_ar, added_on)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [b.category, b.partner, b.city, b.deal.en, b.deal.ar, b.text.en, b.text.ar, b.howTo.en, b.howTo.ar, b.addedOn],
      );
    }
  }

  if ((await isEmpty(client, "entities")) && (await isEmpty(client, "teams"))) {
    const ids = new Map<string, number>();
    for (const entity of SEED_ENTITIES) {
      const { rows } = await client.query<{ id: number }>("INSERT INTO entities (name, description) VALUES ($1, $2) RETURNING id", [entity.name, entity.description]);
      ids.set(entity.name, rows[0].id);
    }
    for (const team of SEED_TEAMS) {
      await client.query("INSERT INTO teams (entity_id, name, description) VALUES ($1, $2, $3)", [ids.get(team.entity) ?? null, team.name, team.description]);
    }
  }
}
