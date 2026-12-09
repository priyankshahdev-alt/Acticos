import { env } from '../config/env.js';
import { putObject } from '../config/storage.js';
import { sealCmsRevision, sealLiveActivity } from '../realtime.js';
import { signAdminToken } from '../middleware/adminAuth.js';
import { badRequest, cleanString, isValidEmail } from '../middleware/validate.js';
import { CmsModel } from '../models/cms.model.js';
import { DemoBookingModel } from '../models/demoBooking.model.js';
import { ContactInquiryModel } from '../models/contactInquiry.model.js';
import { CareerApplicationModel } from '../models/careerApplication.model.js';

async function publishCmsChange(entity) {
  try {
    await CmsModel.recordRevision(entity);
  } catch (err) {
    // A revision marker failure must not roll back a successful admin edit.
    console.error(`[CMS] Could not publish ${entity} revision:`, err.message);
  }
}

export const AdminController = {
  async login(req, res, next) {
    try {
      const email = cleanString(req.body.email);
      const password = cleanString(req.body.password);

      if (
        email.toLowerCase() !== env.admin.email.toLowerCase() ||
        password !== env.admin.password
      ) {
        return res.status(401).json({
          success: false,
          message: 'Invalid admin email or password.',
        });
      }

      const token = signAdminToken(email);
      res.json({
        success: true,
        token,
        admin: { email },
      });
    } catch (err) {
      next(err);
    }
  },

  async overview(_req, res, next) {
    try {
      const [bookings, contacts, careers, team, services, seo, images, settings] =
        await Promise.all([
          DemoBookingModel.findAll(100),
          ContactInquiryModel.findAll(100),
          CareerApplicationModel.findAll(100),
          CmsModel.listTeam(),
          CmsModel.listServices(),
          CmsModel.listSeo(),
          CmsModel.listImages(),
          CmsModel.listSettings(),
        ]);

      res.json({
        success: true,
        data: {
          counts: {
            bookings: bookings.length,
            contacts: contacts.length,
            careers: careers.length,
            team: team.length,
            services: services.length,
            seo: seo.length,
            images: images.length,
          },
          bookings,
          contacts,
          careers,
          team,
          services,
          seo,
          images,
          settings,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  async deleteBooking(req, res, next) {
    try {
      await CmsModel.deleteBooking(req.params.id);
      res.json({ success: true, message: 'Booking deleted.' });
    } catch (err) {
      next(err);
    }
  },

  async deleteContact(req, res, next) {
    try {
      await CmsModel.deleteContact(req.params.id);
      res.json({ success: true, message: 'Inquiry deleted.' });
    } catch (err) {
      next(err);
    }
  },

  async deleteCareer(req, res, next) {
    try {
      await CmsModel.deleteCareer(req.params.id);
      res.json({ success: true, message: 'Application deleted.' });
    } catch (err) {
      next(err);
    }
  },

  // --- Team ---
  async createTeam(req, res, next) {
    try {
      const name = cleanString(req.body.name);
      const role = cleanString(req.body.role);
      const department = cleanString(req.body.department) || 'Development';
      const bio = cleanString(req.body.bio);
      const photo = cleanString(req.body.photo);
      const sortOrder = Number(req.body.sortOrder) || 0;

      if (name.length < 2 || role.length < 2 || bio.length < 5) {
        throw badRequest('Name, role, and bio are required.');
      }

      const created = await CmsModel.createTeamMember({
        name,
        role,
        department,
        bio,
        photo,
        sortOrder,
      });
      await publishCmsChange('team');
      res.status(201).json({ success: true, data: created });
    } catch (err) {
      next(err);
    }
  },

  async updateTeam(req, res, next) {
    try {
      const name = cleanString(req.body.name);
      const role = cleanString(req.body.role);
      const department = cleanString(req.body.department) || 'Development';
      const bio = cleanString(req.body.bio);
      const photo = cleanString(req.body.photo);
      const sortOrder = Number(req.body.sortOrder) || 0;

      if (name.length < 2 || role.length < 2 || bio.length < 5) {
        throw badRequest('Name, role, and bio are required.');
      }

      await CmsModel.updateTeamMember(req.params.id, {
        name,
        role,
        department,
        bio,
        photo,
        sortOrder,
      });
      await publishCmsChange('team');
      res.json({ success: true, message: 'Team member updated.' });
    } catch (err) {
      next(err);
    }
  },

  async deleteTeam(req, res, next) {
    try {
      await CmsModel.deleteTeamMember(req.params.id);
      await publishCmsChange('team');
      res.json({ success: true, message: 'Team member removed.' });
    } catch (err) {
      next(err);
    }
  },

  // --- Services ---
  async upsertService(req, res, next) {
    try {
      const slug = cleanString(req.params.slug);
      const title = cleanString(req.body.title);
      const tagline = cleanString(req.body.tagline);
      const description = cleanString(req.body.description);

      if (!slug || !title || !tagline || !description) {
        throw badRequest('Slug, title, tagline, and description are required.');
      }

      const saved = await CmsModel.upsertService(slug, {
        indexLabel: cleanString(req.body.indexLabel) || '01',
        title,
        tagline,
        description,
        metricValue: cleanString(req.body.metricValue),
        metricLabel: cleanString(req.body.metricLabel),
        ctaLabel: cleanString(req.body.ctaLabel),
        deliverables: Array.isArray(req.body.deliverables)
          ? req.body.deliverables
          : [],
        image: cleanString(req.body.image),
      });
      await publishCmsChange('service');
      res.json({ success: true, data: saved });
    } catch (err) {
      next(err);
    }
  },

  // --- SEO ---
  async upsertSeo(req, res, next) {
    try {
      const pageKey = cleanString(req.params.pageKey);
      const title = cleanString(req.body.title);
      const description = cleanString(req.body.description);

      if (!pageKey || !title || !description) {
        throw badRequest('Page key, title, and description are required.');
      }

      const saved = await CmsModel.upsertSeo(pageKey, {
        title,
        description,
        ogTitle: cleanString(req.body.ogTitle) || title,
        ogDescription: cleanString(req.body.ogDescription) || description,
        keywords: cleanString(req.body.keywords),
      });
      await publishCmsChange('seo');
      res.json({ success: true, data: saved });
    } catch (err) {
      next(err);
    }
  },

  // --- Images ---
  async upsertImage(req, res, next) {
    try {
      const slotKey = cleanString(req.params.slotKey);
      const title = cleanString(req.body.title);
      const category = cleanString(req.body.category) || 'General';
      const imageUrl = cleanString(req.body.imageUrl);
      const altText = cleanString(req.body.altText);

      if (!slotKey || !title || !imageUrl) {
        throw badRequest('Slot key, title, and image URL are required.');
      }

      const saved = await CmsModel.upsertImage(slotKey, {
        title,
        category,
        imageUrl,
        altText,
      });
      await publishCmsChange('image');
      res.json({ success: true, data: saved });
    } catch (err) {
      next(err);
    }
  },

  async deleteImage(req, res, next) {
    try {
      await CmsModel.deleteImage(req.params.id);
      await publishCmsChange('image');
      res.json({ success: true, message: 'Image deleted.' });
    } catch (err) {
      next(err);
    }
  },

  // --- Realtime live activity ---
  async liveActivity(_req, res, next) {
    try {
      const sealed = await sealLiveActivity();
      res.json({ success: true, data: sealed });
    } catch (err) {
      next(err);
    }
  },

  // --- Object Storage ---
  async uploadImage(req, res, next) {
    try {
      const filename = cleanString(req.body.filename) || 'upload';
      const contentType =
        cleanString(req.body.contentType) || 'application/octet-stream';
      const dataBase64 =
        typeof req.body.dataBase64 === 'string' ? req.body.dataBase64 : '';

      if (!contentType.startsWith('image/')) {
        throw badRequest('Only image uploads are supported.');
      }
      if (!dataBase64) {
        throw badRequest('A base64 image payload is required.');
      }

      const buffer = Buffer.from(dataBase64, 'base64');
      if (!buffer.length) {
        throw badRequest('The uploaded image is empty.');
      }
      if (buffer.length > 10 * 1024 * 1024) {
        throw badRequest('Images must be 10 MB or smaller.');
      }

      const safeName =
        filename
          .toLowerCase()
          .replace(/[^a-z0-9.]+/g, '-')
          .replace(/^-+|-+$/g, '')
          .slice(-80) || 'image';
      const key = `site/${Date.now()}-${safeName}`;

      await putObject(key, buffer, contentType);
      res.status(201).json({
        success: true,
        data: { key, url: `/api/infotech/media/${key}` },
      });
    } catch (err) {
      next(err);
    }
  },

  // --- Public CMS live revision signal ---
  async publicCmsLive(_req, res, next) {
    try {
      const sealed = await sealCmsRevision();
      res.json({ success: true, data: sealed });
    } catch (err) {
      next(err);
    }
  },

  // --- Contact / footer settings ---
  async updateSettings(req, res, next) {
    try {
      const allowedKeys = [
        'companyName',
        'email',
        'phone',
        'phoneHours',
        'whatsapp',
        'address1Label',
        'address1',
        'address2Label',
        'address2',
        'address3Label',
        'address3',
      ];
      // Accept either { settings: {...} } or a flat { key: value } object.
      const incoming = req.body?.settings ?? req.body;
      if (!incoming || typeof incoming !== 'object' || Array.isArray(incoming)) {
        throw badRequest('A settings object is required.');
      }

      const entries = {};
      for (const key of allowedKeys) {
        if (key in incoming) {
          entries[key] = cleanString(incoming[key]);
        }
      }

      if (!Object.keys(entries).length) {
        throw badRequest('No valid settings were provided.');
      }
      if (entries.email !== undefined && entries.email && !isValidEmail(entries.email)) {
        throw badRequest('Please enter a valid contact email address.');
      }
      if (
        entries.companyName !== undefined &&
        entries.companyName &&
        entries.companyName.length < 2
      ) {
        throw badRequest('Company name must be at least 2 characters.');
      }

      const saved = await CmsModel.upsertSettings(entries);
      await publishCmsChange('settings');
      res.json({ success: true, data: saved });
    } catch (err) {
      next(err);
    }
  },

  // --- Public CMS read ---
  async publicCms(_req, res, next) {    try {
      const [team, services, seo, images, settings] = await Promise.all([
        CmsModel.listTeam(),
        CmsModel.listServices(),
        CmsModel.listSeo(),
        CmsModel.listImages(),
        CmsModel.listSettings(),
      ]);
      res.json({
        success: true,
        data: { team, services, seo, images, settings },
      });
    } catch (err) {
      next(err);
    }
  },
};
