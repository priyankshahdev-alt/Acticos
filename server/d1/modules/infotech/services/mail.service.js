import { env } from '../config/env.js';
import { isEmailConfigured, sendMail } from '../config/mailer.js';

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildRowsHtml(rows) {
  return rows
    .filter(([, val]) => Boolean(val))
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#475569;font-size:13px;width:160px;vertical-align:top;"><strong>${escapeHtml(label)}</strong></td>
          <td style="padding:8px 12px;border-bottom:1px solid #e5e7eb;color:#0b0f17;font-size:13px;vertical-align:top;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join('');
}

function wrapEmailHtml({ title, subtitle, intro, rows, footerNote }) {
  return `
  <div style="font-family:'Plus Jakarta Sans',Arial,sans-serif;background:#f7f7f4;padding:28px 16px;color:#0b0f17;">
    <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;">
      <div style="background:#080b12;color:#ffffff;padding:20px 24px;">
        <div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#b8f135;font-weight:700;">Acticos Infotech LLP</div>
        <h1 style="margin:6px 0 0;font-size:20px;line-height:1.3;font-weight:700;">${escapeHtml(title)}</h1>
        ${subtitle ? `<p style="margin:4px 0 0;font-size:13px;color:#cbd5e1;">${escapeHtml(subtitle)}</p>` : ''}
      </div>
      <div style="padding:24px;">
        <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#334155;">${escapeHtml(intro)}</p>
        <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;">
          ${buildRowsHtml(rows)}
        </table>
        ${footerNote ? `<p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:#64748b;">${escapeHtml(footerNote)}</p>` : ''}
      </div>
    </div>
  </div>`;
}

async function sendPair({ userEmail, userSubject, userHtml, userText, ownerSubject, ownerHtml, ownerText }) {
  if (!isEmailConfigured()) {
    console.log('[Email:DRY-RUN] User Email ->', userEmail, '| Subject:', userSubject);
    console.log('[Email:DRY-RUN] Owner Email ->', env.ownerEmail, '| Subject:', ownerSubject);
    return {
      sent: false,
      skipped: true,
      userNotified: false,
      ownerNotified: false,
      reason:
        'Email is not configured. Set SMTP_* in server/.env or bind Cloudflare Email Sending (EMAIL).',
    };
  }

  const [userResult, ownerResult] = await Promise.allSettled([
    sendMail({
      from: env.mailFrom,
      to: userEmail,
      replyTo: env.ownerEmail,
      subject: userSubject,
      text: userText,
      html: userHtml,
    }),
    sendMail({
      from: env.mailFrom,
      to: env.ownerEmail,
      replyTo: userEmail,
      subject: ownerSubject,
      text: ownerText,
      html: ownerHtml,
    }),
  ]);

  const userNotified = userResult.status === 'fulfilled';
  const ownerNotified = ownerResult.status === 'fulfilled';

  if (!userNotified) {
    console.error('[SMTP] Failed to send user confirmation email:', userResult.reason?.message);
  }
  if (!ownerNotified) {
    console.error('[SMTP] Failed to send owner notification email:', ownerResult.reason?.message);
  }

  return {
    sent: userNotified && ownerNotified,
    skipped: false,
    userNotified,
    ownerNotified,
  };
}

export const MailService = {
  async sendDemoEmails(booking) {
    const rows = [
      ['Focus Area', booking.focusArea],
      ['Preferred Date', booking.preferredDate],
      ['Preferred Time', booking.preferredTime],
      ['Full Name', booking.fullName],
      ['Work Email', booking.workEmail],
      ['Company', booking.company],
      ['Phone / WhatsApp', booking.phone],
      ['Team / Scope', booking.teamScope],
      ['Notes', booking.notes],
    ];

    const plainDetails = rows
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    return sendPair({
      userEmail: booking.workEmail,
      userSubject: `Demo Request Confirmed — ${booking.focusArea} | Acticos Infotech`,
      userHtml: wrapEmailHtml({
        title: 'Your Demo Session Is Requested',
        subtitle: `${booking.focusArea}${booking.preferredDate ? ` · ${booking.preferredDate}` : ''}${booking.preferredTime ? ` · ${booking.preferredTime}` : ''}`,
        intro: `Hi ${booking.fullName}, thank you for booking a session with Acticos Infotech LLP. Our solutions desk has received your request and will send a calendar invite shortly.`,
        rows,
        footerNote: 'Need to update your slot? Reply directly to this email or write to sales@acticosinfotech.com.',
      }),
      userText: `Hi ${booking.fullName},\n\nThank you for booking a demo with Acticos Infotech LLP.\n\n${plainDetails}\n\nOur solutions desk will send your calendar invite shortly.\n`,
      ownerSubject: `[New Demo Booking] ${booking.fullName} — ${booking.focusArea}`,
      ownerHtml: wrapEmailHtml({
        title: 'New Demo Booking Received',
        subtitle: `Source: ${booking.source || 'book-a-demo'}`,
        intro: `${booking.fullName} (${booking.workEmail}) submitted a new demo request.`,
        rows,
        footerNote: 'Reply directly to this email to respond to the requester.',
      }),
      ownerText: `New Demo Booking Received\n\n${plainDetails}\n`,
    });
  },

  async sendContactEmails(inquiry) {
    const rows = [
      ['Full Name', inquiry.fullName],
      ['Email', inquiry.email],
      ['Company', inquiry.company],
      ['Phone / WhatsApp', inquiry.phone],
      ['Service / Topic', inquiry.service],
      ['Message', inquiry.message],
    ];

    const plainDetails = rows
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    return sendPair({
      userEmail: inquiry.email,
      userSubject: 'We received your message — Acticos Infotech LLP',
      userHtml: wrapEmailHtml({
        title: 'Thank You for Reaching Out',
        subtitle: inquiry.service || 'General & Project Inquiry',
        intro: `Hi ${inquiry.fullName}, we have received your inquiry and a lead from our team will respond within one business day.`,
        rows,
        footerNote: 'Acticos Infotech LLP · https://acticosinfotech.com',
      }),
      userText: `Hi ${inquiry.fullName},\n\nThank you for contacting Acticos Infotech LLP. We received your inquiry:\n\n${plainDetails}\n\nWe will get back to you within one business day.\n`,
      ownerSubject: `[New Inquiry] ${inquiry.fullName}${inquiry.service ? ` — ${inquiry.service}` : ''}`,
      ownerHtml: wrapEmailHtml({
        title: 'New Contact Inquiry Received',
        subtitle: `Source: ${inquiry.source || 'contact-page'}`,
        intro: `${inquiry.fullName} (${inquiry.email}) submitted a contact inquiry.`,
        rows,
        footerNote: 'Reply directly to this email to respond to the sender.',
      }),
      ownerText: `New Contact Inquiry Received\n\n${plainDetails}\n`,
    });
  },

  async sendCareerEmails(application) {
    const rows = [
      ['Role', application.role],
      ['Full Name', application.fullName],
      ['Email', application.email],
      ['Portfolio / LinkedIn', application.portfolioUrl],
    ];

    const plainDetails = rows
      .filter(([, v]) => Boolean(v))
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    return sendPair({
      userEmail: application.email,
      userSubject: `Application Received — ${application.role} | Acticos Infotech`,
      userHtml: wrapEmailHtml({
        title: 'Application Received',
        subtitle: application.role,
        intro: `Hi ${application.fullName}, thank you for applying to Acticos Infotech LLP. Our hiring team will review your profile and reach out if there is a fit.`,
        rows,
        footerNote: 'Acticos Infotech LLP · Careers Desk',
      }),
      userText: `Hi ${application.fullName},\n\nThank you for applying for ${application.role} at Acticos Infotech LLP.\n\n${plainDetails}\n`,
      ownerSubject: `[Career Application] ${application.fullName} — ${application.role}`,
      ownerHtml: wrapEmailHtml({
        title: 'New Career Application',
        subtitle: application.role,
        intro: `${application.fullName} (${application.email}) submitted a career application.`,
        rows,
        footerNote: 'Reply directly to this email to contact the applicant.',
      }),
      ownerText: `New Career Application\n\n${plainDetails}\n`,
    });
  },
};
