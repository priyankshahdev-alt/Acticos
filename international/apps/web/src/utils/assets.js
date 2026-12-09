// Resolve a public-directory asset against Vite's base path.
// In the Group site the app is mounted at /chemical/, so a root-relative
// "/images/x.webp" would otherwise point at the Group site root.
const BASE = import.meta.env.BASE_URL || '/';

export function asset(path = '') {
  return `${BASE}${String(path).replace(/^\/+/, '')}`;
}
