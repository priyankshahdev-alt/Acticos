import { insertRow, selectRows } from '../config/db.js';

export const LiveActivityModel = {
  async record(kind, message) {
    return insertRow(
      'INSERT INTO live_activity (kind, message) VALUES ($1, $2)',
      '',
      [kind, message]
    );
  },

  async list(limit = 12) {
    return selectRows(
      'SELECT id, kind, message, created_at FROM live_activity ORDER BY id DESC LIMIT $1',
      [limit]
    );
  },
};
