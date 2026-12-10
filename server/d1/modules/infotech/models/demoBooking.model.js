import { insertRow, selectRows } from '../config/db.js';

export const DemoBookingModel = {
  async create(data) {
    const createdAt = new Date().toISOString();
    const params = [
      data.focusArea,
      data.preferredDate || '',
      data.preferredTime || '',
      data.fullName,
      data.workEmail,
      data.company || '',
      data.phone || '',
      data.teamScope || '',
      data.notes || '',
      data.source || 'book-a-demo',
      createdAt,
    ];

    const id = await insertRow(
      `INSERT INTO demo_bookings (
        focus_area, preferred_date, preferred_time, full_name, work_email,
        company, phone, team_scope, notes, source, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      `INSERT INTO demo_bookings (
        focus_area, preferred_date, preferred_time, full_name, work_email,
        company, phone, team_scope, notes, source, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      params
    );

    return { id, ...data, createdAt };
  },

  async findAll(limit = 50) {
    return selectRows(
      `SELECT id, focus_area AS "focusArea", preferred_date AS "preferredDate",
              preferred_time AS "preferredTime", full_name AS "fullName",
              work_email AS "workEmail", company, phone, team_scope AS "teamScope",
              notes, source, created_at AS "createdAt"
       FROM demo_bookings
       ORDER BY id DESC
       LIMIT ${Number(limit) || 50}`
    );
  },
};
