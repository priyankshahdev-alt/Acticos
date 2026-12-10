import { insertRow, selectRows } from '../config/db.js';

export const CareerApplicationModel = {
  async create(data) {
    const createdAt = new Date().toISOString();
    const params = [
      data.role || 'General Talent Application',
      data.fullName,
      data.email,
      data.portfolioUrl || '',
      createdAt,
    ];

    const id = await insertRow(
      `INSERT INTO career_applications (
        role, full_name, email, portfolio_url, created_at
      ) VALUES ($1, $2, $3, $4, $5)`,
      `INSERT INTO career_applications (
        role, full_name, email, portfolio_url, created_at
      ) VALUES (?, ?, ?, ?, ?)`,
      params
    );

    return { id, ...data, createdAt };
  },

  async findAll(limit = 50) {
    return selectRows(
      `SELECT id, role, full_name AS "fullName", email,
              portfolio_url AS "portfolioUrl", created_at AS "createdAt"
       FROM career_applications
       ORDER BY id DESC
       LIMIT ${Number(limit) || 50}`
    );
  },
};
