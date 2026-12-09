import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { tryUnifiedAdmin } from '../../../admin/middleware.js';

export function signAdminToken(email) {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + 1000 * 60 * 60 * 24 })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.admin.secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) {
    return null;
  }
  const [payload, sig] = token.split('.');
  const expected = crypto
    .createHmac('sha256', env.admin.secret)
    .update(payload)
    .digest('base64url');

  if (sig.length !== expected.length) return null;
  const valid = crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
  if (!valid) return null;

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function requireAdminAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';

  const legacy = verifyAdminToken(token);
  if (legacy) {
    req.admin = legacy;
    return next();
  }

  // Accept the merged admin console's single sign-on token too.
  const principal = await tryUnifiedAdmin(token);
  if (principal && principal.projects.includes('infotech')) {
    req.admin = {
      id: principal.id,
      email: principal.email,
      name: principal.name,
      role: principal.role,
      sso: true,
    };
    return next();
  }

  return res.status(401).json({
    success: false,
    message: 'Unauthorized. Please sign in to the admin panel.',
  });
}
