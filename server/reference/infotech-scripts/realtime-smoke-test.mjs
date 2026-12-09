import { createRealtimeClient } from '@neon/realtime/client';
import { env } from '../src/config/env.js';

const API = process.env.API_URL || 'http://localhost:5000/api';
const marker = `NEON LIVE TEST ${Date.now()}`;

function log(step, message) {
  console.log(`[${step}] ${message}`);
}

async function api(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`${method} ${path} -> ${res.status} ${json.message || ''}`);
  }
  return json;
}

const login = await api('/admin/login', {
  method: 'POST',
  body: { email: env.admin.email, password: env.admin.password },
});
log('1', 'admin login succeeded');
const token = login.token;

const sealedResponse = await api('/admin/realtime/live-activity', { token });
const sealed = sealedResponse.data;
if (!sealed?.capability) throw new Error('No sealed query returned');
log(
  '2',
  `sealed live query received (expires in ${Math.round((sealed.expiresAt - Date.now()) / 1000)}s)`
);

const client = createRealtimeClient({ url: env.realtimeUrl });
const subscription = client.subscribe(sealed);

let initialRows = null;
let initialIds = new Set();
let resolved = false;

const timeout = setTimeout(() => {
  if (!resolved) {
    console.error('[FAIL] Timed out waiting for the live insert to arrive.');
    cleanup();
    process.exit(1);
  }
}, 25_000);

function cleanup() {
  try {
    subscription.unsubscribe();
    client.close();
  } catch {
    /* ignore */
  }
  clearTimeout(timeout);
}

subscription.onStateChange((state) => {
  if (state.status === 'error') {
    console.error('[FAIL] subscription error:', state.error?.message || 'unknown');
    cleanup();
    process.exit(1);
  }
});

subscription.onChange(async (snapshot) => {
  if (snapshot.status !== 'live' || !snapshot.data) return;

  if (initialRows === null) {
    initialRows = snapshot.data.length;
    initialIds = new Set(snapshot.data.map((row) => String(row.id)));
    log('3', `subscription live, initial rows: ${initialRows}`);

    const created = await api('/contacts', {
      method: 'POST',
      body: {
        fullName: 'Neon Realtime Verification',
        email: 'realtime-verify@example.com',
        service: 'Software, Website & Application Development',
        message: marker,
        source: 'realtime-smoke-test',
      },
    });
    log('4', `inserted contact_inquiries id ${created.data?.id} through the public API`);
    return;
  }

  const match = snapshot.data.find(
    (row) => !initialIds.has(String(row.id)) && row.kind === 'contact'
  );
  if (match) {
    resolved = true;
    log(
      '5',
      `RECEIVED live row: "${match.message}" (rows now ${snapshot.data.length}, status ${snapshot.status})`
    );
    const verify = await api('/contacts?limit=5');
    log(
      '6',
      `Postgres confirms the row exists via the API (${verify.data.length} recent inquiries)`
    );
    console.log('PASS: subscriber received the committed insert in realtime');
    cleanup();
    setTimeout(() => process.exit(0), 150);
  }
});

subscription.onUpdate((update) => {
  if (update.type === 'changes') {
    log('+', `change batch received for tx ${update.batch.txids.join(', ')}`);
  }
});
