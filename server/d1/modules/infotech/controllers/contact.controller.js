import { SubmissionService } from '../services/submission.service.js';
import {
  badRequest,
  cleanString,
  isValidEmail,
  isValidOptionalPhone,
} from '../middleware/validate.js';

export const ContactController = {
  async create(req, res, next) {
    try {
      const fullName = cleanString(req.body.fullName);
      const email = cleanString(req.body.email);
      const company = cleanString(req.body.company);
      const phone = cleanString(req.body.phone);
      const service = cleanString(req.body.service);
      const message = cleanString(req.body.message);
      const source = cleanString(req.body.source) || 'contact-page';

      if (fullName.length < 2) {
        throw badRequest('Please enter your full name.');
      }
      if (!isValidEmail(email)) {
        throw badRequest('Please enter a valid email address.');
      }
      if (!isValidOptionalPhone(phone)) {
        throw badRequest('Please enter a valid phone number or leave it blank.');
      }
      if (message.length < 10) {
        throw badRequest('Please share a brief description of your inquiry.');
      }

      const result = await SubmissionService.submitContactInquiry({
        fullName,
        email,
        company,
        phone,
        service,
        message,
        source,
      });

      res.status(201).json({
        success: true,
        message: 'Inquiry saved and confirmation emails processed.',
        data: result.record,
        emailStatus: result.emailStatus,
      });
    } catch (err) {
      next(err);
    }
  },

  async list(req, res, next) {
    try {
      const rows = await SubmissionService.listContactInquiries(req.query.limit);
      res.json({ success: true, data: rows });
    } catch (err) {
      next(err);
    }
  },
};
