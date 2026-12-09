import { env } from '../src/config/env.js';

const API = process.env.API_URL || 'http://localhost:5000/api';

// 1x1 transparent PNG
const PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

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
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${json.message || ''}`);
  return json;
}

const login = await api('/admin/login', {
  method: 'POST',
  body: { email: env.admin.email, password: env.admin.password },
});
console.log('[1] admin login succeeded');

const upload = await api('/admin/uploads', {
  method: 'POST',
  token: login.token,
  body: {
    filename: 'neon-storage-smoke-test.png',
    contentType: 'image/png',
    dataBase64: PNG_BASE64,
  },
});
const { key, url } = upload.data;
console.log('[2] uploaded object to the "uploads" bucket:', key);

const media = await fetch(`http://localhost:5000${url}`);
const bytes = Buffer.from(await media.arrayBuffer());
if (!media.ok) throw new Error(`GET ${url} -> ${media.status}`);
const expected = Buffer.from(PNG_BASE64, 'base64');
if (bytes.length !== expected.length || !bytes.equals(expected)) {
  throw new Error('Downloaded object does not match the uploaded bytes.');
}
console.log(
  `[3] downloaded through the API: ${bytes.length} bytes, ${media.headers.get('content-type')}`
);
console.log('PASS: Object Storage upload and download verified end to end');
