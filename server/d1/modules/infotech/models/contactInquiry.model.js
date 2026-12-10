import { insertRow, selectRows } from '../config/db.js';

export const ContactInquiryModel = {
  async create(data) {
    const createdAt = new Date().toISOString();
    const params = [
      data.fullName,
      data.email,
      data.company || '',
      data.phone || '',
      data.service || '',
      data.message,
      data.source || 'contact-page',
      createdAt,
    ];

    const id = await insertRow(
      `INSERT INTO contact_inquiries (
        full_name, email, company, phone, service, message, source, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      `INSERT INTO contact_inquiries (
        full_name, email, company, phone, service, message, source, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      params
    );

    return { id, ...data, createdAt };
  },

  async findAll(limit = 50) {
    return selectRows(
      `SELECT id, full_name AS "fullName", email, company, phone, service,
              message, source, created_at AS "createdAt"
       FROM contact_inquiries
       ORDER BY id DESC
       LIMIT ${Number(limit) || 50}`
    );
  },
};
