import { env, getEmailBinding, isSmtpConfigured } from './env.js';

let transporter = null;
let nodemailerModule = null;

function toEmailAddress(value) {
  if (!value) return value;
  const match = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(String(value));
  if (!match) return String(value).trim();
  const name = match[1].trim();
  const email = match[2].trim();
  return name ? { email, name } : email;
}

async function getNodeTransporter() {
  if (!isSmtpConfigured()) {
    return null;
  }

  if (!transporter) {
    if (!nodemailerModule) {
      nodemailerModule = (await import('nodemailer')).default;
    }
    transporter = nodemailerModule.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }

  return transporter;
}

export function isEmailConfigured() {
  return Boolean(getEmailBinding()) || isSmtpConfigured();
}

/**
 * Sends one email through Cloudflare Email Sending when the EMAIL binding is
 * present, otherwise through nodemailer using SMTP_* settings.
 */
export async function sendMail(message) {
  const binding = getEmailBinding();

  if (binding) {
    const payload = {
      to: message.to,
      from: toEmailAddress(message.from || env.mailFrom),
      subject: message.subject,
    };
    if (message.html) payload.html = message.html;
    if (message.text) payload.text = message.text;
    if (message.replyTo) payload.replyTo = toEmailAddress(message.replyTo);
    return binding.send(payload);
  }

  const nodeTransporter = await getNodeTransporter();
  if (!nodeTransporter) {
    throw new Error(
      'Email is not configured. Set SMTP_* or bind Cloudflare Email Sending (EMAIL).'
    );
  }
  return nodeTransporter.sendMail(message);
}

export async function verifySmtpConnection() {
  if (getEmailBinding()) {
    console.log('[Email] Cloudflare Email Sending binding detected (EMAIL).');
    return true;
  }

  const client = await getNodeTransporter();
  if (!client) {
    console.warn(
      '[SMTP] Credentials not configured. Emails will be logged instead of sent until SMTP_* env vars or the EMAIL binding is set.'
    );
    return false;
  }

  try {
    await client.verify();
    console.log(`[SMTP] Connected to ${env.smtp.host}:${env.smtp.port}`);
    return true;
  } catch (err) {
    console.error('[SMTP] Connection verification failed:', err.message);
    return false;
  }
}
