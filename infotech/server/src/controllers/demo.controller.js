import { SubmissionService } from '../services/submission.service.js';
import {
  badRequest,
  cleanString,
  isValidEmail,
  isValidOptionalPhone,
} from '../middleware/validate.js';

export const DemoController = {
  async create(req, res, next) {
    try {
      const focusArea = cleanString(req.body.focusArea) || 'Platform Demo';
      const preferredDate = cleanString(req.body.preferredDate);
      const preferredTime = cleanString(req.body.preferredTime);
      const fullName = cleanString(req.body.fullName);
      const workEmail = cleanString(req.body.workEmail);
      const company = cleanString(req.body.company);
      const phone = cleanString(req.body.phone);
      const teamScope = cleanString(req.body.teamScope);
      const notes = cleanString(req.body.notes);
      const source = cleanString(req.body.source) || 'book-a-demo';

      if (fullName.length < 2) {
        throw badRequest('Please enter your full name.');
      }
      if (!isValidEmail(workEmail)) {
        throw badRequest('Please provide a valid work email address.');
      }
      if (!isValidOptionalPhone(phone)) {
        throw badRequest(
          'Please enter a valid WhatsApp or phone number, or leave it blank.'
        );
      }

      const result = await SubmissionService.submitDemoBooking({
        focusArea,
        preferredDate,
        preferredTime,
        fullName,
        workEmail,
        company,
        phone,
        teamScope,
        notes,
        source,
      });

      res.status(201).json({
        success: true,
        message: 'Demo request saved and confirmation emails processed.',
        data: result.record,
        emailStatus: result.emailStatus,
      });
    } catch (err) {
      next(err);
    }
  },

  async list(req, res, next) {
    try {
      const rows = await SubmissionService.listDemoBookings(req.query.limit);
      res.json({ success: true, data: rows });
    } catch (err) {
      next(err);
    }
  },
};
