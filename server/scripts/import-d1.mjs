/**
 * Import a Cloudflare D1 `wrangler d1 export` SQL file into the unified
 * Postgres schema.
 *
 * Usage:
 *   node --import tsx scripts/import-d1.mjs --file infotech.sql --schema infotech
 *   node --import tsx scripts/import-d1.mjs --file international.sql --schema international
 *
 * The importer:
 *  - reads the dump's own CREATE TABLE / ALTER TABLE statements so column order
 *    is preserved even when INSERT statements omit a column list;
 *  - ignores DDL and only replays INSERTs;
 *  - writes with ON CONFLICT DO NOTHING so it can be re-run safely.
 */
import { readFile } from "node:fs/promises";

import { closePool, getPool } from "../src/db/pool.ts";

const BOOLEAN_COLUMNS = {
  infotech: {},
  international: {
    users: ["isActive"],
    products: ["isSample"],
    contact_messages: ["isRead"],
  },
};

const SKIP_TABLES = new Set(["sqlite_sequence", "__d1_migrations", "d1_migrations"]);

function arg(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 && process.argv[index + 1] ? process.argv[index + 1] : fallback;
}

const file = arg("file");
const schema = arg("schema");
const dryRun = process.argv.includes("--dry-run");

if (!file || !["infotech", "international"].includes(schema)) {
  console.error(
    "Usage: node --import tsx scripts/import-d1.mjs --file <export.sql> --schema <infotech|international> [--dry-run]",
  );
  process.exit(1);
}

function splitStatements(sql) {
  const statements = [];
  let current = "";
  let inSingle = false;
  let inDouble = false;

  for (let index = 0; index < sql.length; index += 1) {
    const char = sql[index];

    if (inSingle) {
      current += char;
      if (char === "'") {
        if (sql[index + 1] === "'") {
          current += "'";
          index += 1;
        } else {
          inSingle = false;
        }
      }
      continue;
    }

    if (inDouble) {
      current += char;
      if (char === '"') inDouble = false;
      continue;
    }

    if (char === "'") {
      inSingle = true;
      current += char;
      continue;
    }
    if (char === '"') {
      inDouble = true;
      current += char;
      continue;
    }
    if (char === ";") {
      if (current.trim()) statements.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }

  if (current.trim()) statements.push(current.trim());
  return statements;
}

function unquoteIdentifier(value) {
  return value.trim().replace(/^"(.*)"$/s, "$1").replace(/""/g, '"');
}

function quoteIdentifier(value) {
  return `"${String(value).replace(/"/g, '""')}"`;
}

function splitTopLevel(text) {
  const parts = [];
  let current = "";
  let depth = 0;
  let inSingle = false;
  let inDouble = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (inSingle) {
      current += char;
      if (char === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      current += char;
      if (char === '"') inDouble = false;
      continue;
    }
    if (char === "'") {
      inSingle = true;
      current += char;
      continue;
    }
    if (char === '"') {
      inDouble = true;
      current += char;
      continue;
    }
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (char === "," && depth === 0) {
      parts.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function parseCreateColumns(body) {
  const columns = [];
  for (const part of splitTopLevel(body)) {
    if (/^(PRIMARY|UNIQUE|FOREIGN|CHECK|CONSTRAINT)\b/i.test(part)) continue;
    const match = /^(?:"([^"]+)"|([A-Za-z0-9_]+))/.exec(part);
    const name = match ? unquoteIdentifier(match[1] || match[2]) : "";
    if (name) columns.push(name);
  }
  return columns;
}

function coerceUnquoted(raw) {
  const value = raw.trim();
  if (!value) return null;
  if (/^NULL$/i.test(value)) return null;
  if (/^TRUE$/i.test(value)) return true;
  if (/^FALSE$/i.test(value)) return false;
  if (/^-?\d+$/.test(value)) return Number(value);
  if (/^-?\d+\.\d+$/.test(value)) return Number(value);
  const blob = /^X'([0-9a-f]*)'$/i.exec(value);
  if (blob) return Buffer.from(blob[1], "hex");
  return value;
}

function parseTuples(text) {
  const rows = [];
  let index = 0;

  while (index < text.length) {
    while (index < text.length && /[\s,]/.test(text[index])) index += 1;
    if (text[index] !== "(") break;
    index += 1;
    const row = [];
    let current = "";

    while (index < text.length) {
      const char = text[index];

      if (char === "'") {
        index += 1;
        let value = "";
        while (index < text.length) {
          if (text[index] === "'") {
            if (text[index + 1] === "'") {
              value += "'";
              index += 2;
              continue;
            }
            index += 1;
            break;
          }
          value += text[index];
          index += 1;
        }
        row.push(value);
        while (index < text.length && /\s/.test(text[index])) index += 1;
        if (text[index] === ",") {
          index += 1;
          continue;
        }
        if (text[index] === ")") {
          index += 1;
          rows.push(row);
          break;
        }
        continue;
      }

      if (char === ")") {
        row.push(coerceUnquoted(current));
        current = "";
        index += 1;
        rows.push(row);
        break;
      }

      if (char === ",") {
        row.push(coerceUnquoted(current));
        current = "";
        index += 1;
        continue;
      }

      current += char;
      index += 1;
    }
  }

  return rows;
}

async function columnsFor(client, table) {
  const result = await client.query(
    `SELECT column_name
       FROM information_schema.columns
      WHERE table_schema = $1 AND table_name = $2
      ORDER BY ordinal_position`,
    [schema, table],
  );
  return result.rows.map((row) => row.column_name);
}

function toBoolean(value) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") return /^(1|true|t|yes|on)$/i.test(value.trim());
  return Boolean(value);
}

const sql = await readFile(file, "utf8");
const statements = splitStatements(sql);

// First pass: learn the D1 column order from the dump itself.
const sourceColumns = new Map();
for (const statement of statements) {
  const create = /^\s*CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:"([^"]+)"|([A-Za-z0-9_.]+))\s*\(([\s\S]+)\)\s*$/i.exec(
    statement,
  );
  if (create) {
    const table = unquoteIdentifier(create[1] || create[2]).split(".").pop();
    if (table) sourceColumns.set(table, parseCreateColumns(create[3]));
    continue;
  }

  const alter = /^\s*ALTER\s+TABLE\s+(?:"([^"]+)"|([A-Za-z0-9_.]+))\s+ADD\s+(?:COLUMN\s+)?(?:"([^"]+)"|([A-Za-z0-9_]+))/i.exec(
    statement,
  );
  if (alter) {
    const table = unquoteIdentifier(alter[1] || alter[2]).split(".").pop();
    const column = unquoteIdentifier(alter[3] || alter[4]);
    if (table && column) {
      const existing = sourceColumns.get(table) ?? [];
      if (!existing.includes(column)) existing.push(column);
      sourceColumns.set(table, existing);
    }
  }
}

const pool = getPool();
const client = await pool.connect();
const counts = new Map();

try {
  await client.query("BEGIN");

  for (const statement of statements) {
    const match = /^\s*INSERT\s+(?:OR\s+\w+\s+)?INTO\s+(?:"([^"]+)"|([A-Za-z0-9_.]+))\s*(?:\(([^)]*)\))?\s*VALUES\s*([\s\S]+)$/i.exec(
      statement,
    );
    if (!match) continue;

    const table = unquoteIdentifier(match[1] || match[2]).split(".").pop();
    if (!table || SKIP_TABLES.has(table)) continue;

    const rows = parseTuples(match[4]);
    const source = match[3]
      ? match[3].split(",").map((column) => unquoteIdentifier(column)).filter(Boolean)
      : sourceColumns.get(table) ?? (await columnsFor(client, table));

    const pgColumns = new Set(await columnsFor(client, table));
    const columns = [];
    const keptIndexes = [];
    source.forEach((column, index) => {
      if (!pgColumns.has(column)) {
        console.warn(`[import] ${schema}.${table}: skipping unknown column "${column}"`);
        return;
      }
      columns.push(column);
      keptIndexes.push(index);
    });

    if (columns.length === 0) {
      console.warn(`[import] ${schema}.${table}: no matching columns, skipping`);
      continue;
    }

    const booleanColumns = new Set(BOOLEAN_COLUMNS[schema]?.[table] ?? []);
    const placeholders = `(${columns.map((_, index) => `$${index + 1}`).join(", ")})`;
    const insertSql = `INSERT INTO ${quoteIdentifier(schema)}.${quoteIdentifier(table)} (${columns
      .map(quoteIdentifier)
      .join(", ")}) VALUES ${placeholders} ON CONFLICT DO NOTHING`;

    for (const row of rows) {
      if (row.length !== source.length) {
        console.warn(
          `[import] ${schema}.${table}: expected ${source.length} values, got ${row.length}; skipping row`,
        );
        continue;
      }

      const values = keptIndexes.map((sourceIndex, columnIndex) => {
        const column = columns[columnIndex];
        return booleanColumns.has(column) ? toBoolean(row[sourceIndex]) : row[sourceIndex];
      });

      if (dryRun) {
        counts.set(table, (counts.get(table) ?? 0) + 1);
        continue;
      }

      const result = await client.query(insertSql, values);
      counts.set(table, (counts.get(table) ?? 0) + (result.rowCount ?? 0));
    }
  }

  if (dryRun) {
    await client.query("ROLLBACK");
    console.log("[import] dry run only, nothing written");
  } else {
    await client.query("COMMIT");
  }

  for (const [table, count] of [...counts.entries()].sort()) {
    console.log(`[import] ${schema}.${table}: ${count} row(s)`);
  }
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await closePool();
}
