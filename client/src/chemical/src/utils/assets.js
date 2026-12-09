// Public assets for the International app live in client/public/chemical and
// are served under /chemical, even though the whole site is one Vite project.
const BASE = '/chemical/';

export function asset(path = '') {
  return `${BASE}${String(path).replace(/^\/+/, '')}`;
}
