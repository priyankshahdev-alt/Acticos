import { SubmissionService } from '../services/submission.service.js';
import {
  badRequest,
  cleanString,
  isValidEmail,
} from '../middleware/validate.js';

export const CareerController = {
  async create(req, res, next) {
    try {
      const role = cleanString(req.body.role) || 'General Talent Application';
      const fullName = cleanString(req.body.fullName);
      const email = cleanString(req.body.email);
      const portfolioUrl = cleanString(req.body.portfolioUrl);

      if (fullName.length < 2) {
        throw badRequest('Please enter your full name.');
      }
      if (!isValidEmail(email)) {
        throw badRequest('Please provide a valid email address.');
      }

      const result = await SubmissionService.submitCareerApplication({
        role,
        fullName,
        email,
        portfolioUrl,
      });

      res.status(201).json({
        success: true,
        message: 'Application saved and confirmation emails processed.',
        data: result.record,
        emailStatus: result.emailStatus,
      });
    } catch (err) {
      next(err);
    }
  },

  async list(req, res, next) {
    try {
      const rows = await SubmissionService.listCareerApplications(req.query.limit);
      res.json({ success: true, data: rows });
    } catch (err) {
      next(err);
    }
  },
};
