export const ROUTES = {
  overview: '/',
  map: '/map',
  history: '/history',
  analytics: '/analytics',
  settings: '/settings',
};

const PATH_TO_PAGE = {
  '/': 'overview',
  '/overview': 'overview',
  '/map': 'map',
  '/live-map': 'map',
  '/history': 'history',
  '/analytics': 'analytics',
  '/settings': 'settings',
};

export function normalizePathname(pathname = '/') {
  if (!pathname) return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned.toLowerCase();
}

export function getPageFromPath(pathname) {
  const normalized = normalizePathname(pathname);
  return PATH_TO_PAGE[normalized] || 'not-found';
}

export function getPathFromPage(page) {
  return ROUTES[page] || '/';
}
