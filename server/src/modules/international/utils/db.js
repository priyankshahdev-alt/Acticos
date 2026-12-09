export const nowIso = () => new Date().toISOString();

export const newId = () => crypto.randomUUID();

/**
 * The International module was written for Cloudflare D1 and uses `?`
 * placeholders. Postgres wants `$1, $2, ...`. This converts them while
 * leaving `?` characters inside SQL string literals and quoted identifiers
 * untouched.
 */
function convertPlaceholders(sql) {
  let out = '';
  let index = 0;
  let position = 0;
  let inSingle = false;
  let inDouble = false;

  while (index < sql.length) {
    const char = sql[index];

    if (inSingle) {
      out += char;
      if (char === "'") {
        if (sql[index + 1] === "'") {
          out += "'";
          index += 2;
          continue;
        }
        inSingle = false;
      }
      index += 1;
      continue;
    }

    if (inDouble) {
      out += char;
      if (char === '"') inDouble = false;
      index += 1;
      continue;
    }

    if (char === "'") {
      inSingle = true;
      out += char;
      index += 1;
      continue;
    }

    if (char === '"') {
      inDouble = true;
      out += char;
      index += 1;
      continue;
    }

    if (char === '?') {
      position += 1;
      out += `$${position}`;
      index += 1;
      continue;
    }

    out += char;
    index += 1;
  }

  return out;
}

/**
 * The old SQLite schema is case-insensitive for column names. Postgres folds
 * unquoted identifiers to lowercase, so `p.createdAt` would look for
 * `createdat`. Quote any identifier that has an uppercase character after its
 * first character. String literals and already-quoted identifiers are skipped.
 */
function quoteCamelCaseIdentifiers(sql) {
  let out = '';
  let index = 0;
  let inSingle = false;
  let inDouble = false;

  while (index < sql.length) {
    const char = sql[index];

    if (inSingle) {
      out += char;
      if (char === "'") {
        if (sql[index + 1] === "'") {
          out += "'";
          index += 2;
          continue;
        }
        inSingle = false;
      }
      index += 1;
      continue;
    }

    if (inDouble) {
      out += char;
      if (char === '"') {
        if (sql[index + 1] === '"') {
          out += '"';
          index += 2;
          continue;
        }
        inDouble = false;
      }
      index += 1;
      continue;
    }

    if (char === "'") {
      inSingle = true;
      out += char;
      index += 1;
      continue;
    }

    if (char === '"') {
      inDouble = true;
      out += char;
      index += 1;
      continue;
    }

    if (/[A-Za-z_]/.test(char)) {
      let token = char;
      let cursor = index + 1;
      while (cursor < sql.length && /[A-Za-z0-9_]/.test(sql[cursor])) {
        token += sql[cursor];
        cursor += 1;
      }
      if (/^[a-z][A-Za-z0-9_]*[A-Z]/.test(token)) {
        out += `"${token}"`;
      } else {
        out += token;
      }
      index = cursor;
      continue;
    }

    out += char;
    index += 1;
  }

  return out;
}

export function toPgSql(sql) {
  return quoteCamelCaseIdentifiers(convertPlaceholders(sql));
}

export async function dbAll(db, sql, ...params) {
  const result = await db.query(toPgSql(sql), params);
  return result.rows || [];
}

export async function dbFirst(db, sql, ...params) {
  const rows = await dbAll(db, sql, ...params);
  return rows[0] ?? null;
}

export async function dbRun(db, sql, ...params) {
  const result = await db.query(toPgSql(sql), params);
  const changes = result.rowCount ?? 0;
  // Keep the D1 `result.meta.changes` shape the controllers already use.
  return { changes, meta: { changes }, rows: result.rows || [], rowCount: changes };
}
