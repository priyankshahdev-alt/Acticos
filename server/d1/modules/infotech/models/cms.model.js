import { executeQuery, insertRow, selectRows } from '../config/db.js';

export const CmsModel = {
  // --- Submissions delete ---
  async deleteBooking(id) {
    return executeQuery(
      'DELETE FROM demo_bookings WHERE id = $1',
      'DELETE FROM demo_bookings WHERE id = ?',
      [Number(id)]
    );
  },

  async deleteContact(id) {
    return executeQuery(
      'DELETE FROM contact_inquiries WHERE id = $1',
      'DELETE FROM contact_inquiries WHERE id = ?',
      [Number(id)]
    );
  },

  async deleteCareer(id) {
    return executeQuery(
      'DELETE FROM career_applications WHERE id = $1',
      'DELETE FROM career_applications WHERE id = ?',
      [Number(id)]
    );
  },

  // --- Team Members ---
  async listTeam() {
    return selectRows(
      `SELECT id, name, role, department, bio, photo, sort_order AS "sortOrder", created_at AS "createdAt"
       FROM team_members
       ORDER BY sort_order ASC, id ASC`
    );
  },

  async createTeamMember(data) {
    const createdAt = new Date().toISOString();
    const id = await insertRow(
      `INSERT INTO team_members (name, role, department, bio, photo, sort_order, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      `INSERT INTO team_members (name, role, department, bio, photo, sort_order, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.role,
        data.department,
        data.bio,
        data.photo || '',
        Number(data.sortOrder) || 0,
        createdAt,
      ]
    );
    return { id, ...data, createdAt };
  },

  async updateTeamMember(id, data) {
    return executeQuery(
      `UPDATE team_members
       SET name = $1, role = $2, department = $3, bio = $4, photo = $5, sort_order = $6
       WHERE id = $7`,
      `UPDATE team_members
       SET name = ?, role = ?, department = ?, bio = ?, photo = ?, sort_order = ?
       WHERE id = ?`,
      [
        data.name,
        data.role,
        data.department,
        data.bio,
        data.photo || '',
        Number(data.sortOrder) || 0,
        Number(id),
      ]
    );
  },

  async deleteTeamMember(id) {
    return executeQuery(
      'DELETE FROM team_members WHERE id = $1',
      'DELETE FROM team_members WHERE id = ?',
      [Number(id)]
    );
  },

  // --- Services / Verticals ---
  async listServices() {
    return selectRows(
      `SELECT id, slug, index_label AS "indexLabel", title, tagline, description,
              metric_value AS "metricValue", metric_label AS "metricLabel",
              cta_label AS "ctaLabel", deliverables_json AS "deliverablesJson",
              image, updated_at AS "updatedAt"
       FROM services_verticals
       ORDER BY index_label ASC, id ASC`
    );
  },

  async upsertService(slug, data) {
    const updatedAt = new Date().toISOString();
    const deliverablesJson = JSON.stringify(
      Array.isArray(data.deliverables) ? data.deliverables : []
    );
    const existing = await selectRows(
      `SELECT id FROM services_verticals WHERE slug = '${slug.replace(/'/g, "''")}'`
    );

    if (existing.length > 0) {
      await executeQuery(
        `UPDATE services_verticals
         SET index_label = $1, title = $2, tagline = $3, description = $4,
             metric_value = $5, metric_label = $6, cta_label = $7,
             deliverables_json = $8, image = $9, updated_at = $10
         WHERE slug = $11`,
        `UPDATE services_verticals
         SET index_label = ?, title = ?, tagline = ?, description = ?,
             metric_value = ?, metric_label = ?, cta_label = ?,
             deliverables_json = ?, image = ?, updated_at = ?
         WHERE slug = ?`,
        [
          data.indexLabel || '01',
          data.title,
          data.tagline,
          data.description,
          data.metricValue || '',
          data.metricLabel || '',
          data.ctaLabel || '',
          deliverablesJson,
          data.image || '',
          updatedAt,
          slug,
        ]
      );
      return { slug, ...data, updatedAt };
    }

    const id = await insertRow(
      `INSERT INTO services_verticals (
        slug, index_label, title, tagline, description, metric_value,
        metric_label, cta_label, deliverables_json, image, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      `INSERT INTO services_verticals (
        slug, index_label, title, tagline, description, metric_value,
        metric_label, cta_label, deliverables_json, image, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        slug,
        data.indexLabel || '01',
        data.title,
        data.tagline,
        data.description,
        data.metricValue || '',
        data.metricLabel || '',
        data.ctaLabel || '',
        deliverablesJson,
        data.image || '',
        updatedAt,
      ]
    );
    return { id, slug, ...data, updatedAt };
  },

  // --- SEO Settings ---
  async listSeo() {
    return selectRows(
      `SELECT id, page_key AS "pageKey", title, description,
              og_title AS "ogTitle", og_description AS "ogDescription",
              keywords, updated_at AS "updatedAt"
       FROM seo_settings
       ORDER BY id ASC`
    );
  },

  async upsertSeo(pageKey, data) {
    const updatedAt = new Date().toISOString();
    const existing = await selectRows(
      `SELECT id FROM seo_settings WHERE page_key = '${pageKey.replace(/'/g, "''")}'`
    );

    if (existing.length > 0) {
      await executeQuery(
        `UPDATE seo_settings
         SET title = $1, description = $2, og_title = $3,
             og_description = $4, keywords = $5, updated_at = $6
         WHERE page_key = $7`,
        `UPDATE seo_settings
         SET title = ?, description = ?, og_title = ?,
             og_description = ?, keywords = ?, updated_at = ?
         WHERE page_key = ?`,
        [
          data.title,
          data.description,
          data.ogTitle || data.title,
          data.ogDescription || data.description,
          data.keywords || '',
          updatedAt,
          pageKey,
        ]
      );
      return { pageKey, ...data, updatedAt };
    }

    const id = await insertRow(
      `INSERT INTO seo_settings (
        page_key, title, description, og_title, og_description, keywords, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      `INSERT INTO seo_settings (
        page_key, title, description, og_title, og_description, keywords, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        pageKey,
        data.title,
        data.description,
        data.ogTitle || data.title,
        data.ogDescription || data.description,
        data.keywords || '',
        updatedAt,
      ]
    );
    return { id, pageKey, ...data, updatedAt };
  },

  // --- Site Images ---
  async listImages() {
    return selectRows(
      `SELECT id, slot_key AS "slotKey", title, category, image_url AS "imageUrl",
              alt_text AS "altText", updated_at AS "updatedAt"
       FROM site_images
       ORDER BY id DESC`
    );
  },

  async upsertImage(slotKey, data) {
    const updatedAt = new Date().toISOString();
    const existing = await selectRows(
      `SELECT id FROM site_images WHERE slot_key = '${slotKey.replace(/'/g, "''")}'`
    );

    if (existing.length > 0) {
      await executeQuery(
        `UPDATE site_images
         SET title = $1, category = $2, image_url = $3, alt_text = $4, updated_at = $5
         WHERE slot_key = $6`,
        `UPDATE site_images
         SET title = ?, category = ?, image_url = ?, alt_text = ?, updated_at = ?
         WHERE slot_key = ?`,
        [
          data.title,
          data.category || 'General',
          data.imageUrl,
          data.altText || '',
          updatedAt,
          slotKey,
        ]
      );
      return { slotKey, ...data, updatedAt };
    }

    const id = await insertRow(
      `INSERT INTO site_images (slot_key, title, category, image_url, alt_text, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      `INSERT INTO site_images (slot_key, title, category, image_url, alt_text, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        slotKey,
        data.title,
        data.category || 'General',
        data.imageUrl,
        data.altText || '',
        updatedAt,
      ]
    );
    return { id, slotKey, ...data, updatedAt };
  },

  async deleteImage(id) {
    return executeQuery(
      'DELETE FROM site_images WHERE id = $1',
      'DELETE FROM site_images WHERE id = ?',
      [Number(id)]
    );
  },

  // --- Site Settings (footer / contact details) ---
  async listSettings() {
    return selectRows(
      `SELECT key, value, updated_at AS "updatedAt"
       FROM site_settings
       ORDER BY key ASC`
    );
  },

  async upsertSettings(entries) {
    const updatedAt = new Date().toISOString();
    for (const [key, value] of Object.entries(entries)) {
      await executeQuery(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES ($1, $2, $3)
         ON CONFLICT (key)
         DO UPDATE SET value = EXCLUDED.value, updated_at = EXCLUDED.updated_at`,
        '',
        [key, value, updatedAt]
      );
    }
    return this.listSettings();
  },

  async recordRevision(entity) {
    return insertRow(
      'INSERT INTO cms_revision (entity) VALUES ($1)',
      '',
      [entity]
    );
  },
};
