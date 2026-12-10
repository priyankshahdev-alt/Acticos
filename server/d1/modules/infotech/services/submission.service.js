import { DemoBookingModel } from '../models/demoBooking.model.js';
import { ContactInquiryModel } from '../models/contactInquiry.model.js';
import { CareerApplicationModel } from '../models/careerApplication.model.js';
import { LiveActivityModel } from '../models/liveActivity.model.js';
import { MailService } from './mail.service.js';

async function announce(kind, message) {
  try {
    await LiveActivityModel.record(kind, message);
  } catch (err) {
    // Live activity is a reporting nicety; a failure must never block a submission.
    console.error(`[LiveActivity] Could not record ${kind} event:`, err.message);
  }
}

export const SubmissionService = {
  async submitDemoBooking(payload) {
    const saved = await DemoBookingModel.create(payload);
    await announce('demo', `New demo request · ${payload.focusArea}`);
    const emailStatus = await MailService.sendDemoEmails(saved);
    return { record: saved, emailStatus };
  },

  async listDemoBookings(limit) {
    return DemoBookingModel.findAll(limit);
  },

  async submitContactInquiry(payload) {
    const saved = await ContactInquiryModel.create(payload);
    await announce(
      'contact',
      `New project brief · ${payload.service || 'General enquiry'}`
    );
    const emailStatus = await MailService.sendContactEmails(saved);
    return { record: saved, emailStatus };
  },

  async listContactInquiries(limit) {
    return ContactInquiryModel.findAll(limit);
  },

  async submitCareerApplication(payload) {
    const saved = await CareerApplicationModel.create(payload);
    await announce('career', `New application · ${payload.role}`);
    const emailStatus = await MailService.sendCareerEmails(saved);
    return { record: saved, emailStatus };
  },

  async listCareerApplications(limit) {
    return CareerApplicationModel.findAll(limit);
  },
};
