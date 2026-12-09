import { createRealtime, rawSql } from '@neon/realtime/server';
import { env } from './config/env.js';

function databaseNameFromUrl(url) {
  try {
    return new URL(url).pathname.replace(/^\//, '') || 'neondb';
  } catch {
    return 'neondb';
  }
}

export const realtime = env.realtimeSecret
  ? createRealtime({
      secret: env.realtimeSecret,
      db: databaseNameFromUrl(env.databaseUrl),
    })
  : null;

export const LIVE_ACTIVITY_SQL = `SELECT id, kind, message, created_at
  FROM infotech.live_activity
  ORDER BY id DESC
  LIMIT 12`;

export function liveActivityQuery() {
  return rawSql(LIVE_ACTIVITY_SQL);
}

export async function sealLiveActivity() {
  if (!realtime) {
    throw new Error(
      'Neon Realtime is not configured. Run `neon deploy` to pull NEON_REALTIME_URL and NEON_REALTIME_SECRET.'
    );
  }
  return realtime.seal({ query: liveActivityQuery() });
}

export const CMS_REVISION_SQL = `SELECT id, entity, created_at
  FROM infotech.cms_revision
  ORDER BY id DESC
  LIMIT 5`;

export function cmsRevisionQuery() {
  return rawSql(CMS_REVISION_SQL);
}

export async function sealCmsRevision() {
  if (!realtime) {
    throw new Error(
      'Neon Realtime is not configured. Run `neon deploy` to pull NEON_REALTIME_URL and NEON_REALTIME_SECRET.'
    );
  }
  return realtime.seal({ query: cmsRevisionQuery() });
}

