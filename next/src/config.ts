export const CATALOG_SOURCE = {
  owner: 'getto-dev',
  repo: 'smeta',
  branch: 'main',
  path: 'data',
} as const;

export const REMOTE_DATA_BASE = `https://raw.githubusercontent.com/${CATALOG_SOURCE.owner}/${CATALOG_SOURCE.repo}/${CATALOG_SOURCE.branch}/${CATALOG_SOURCE.path}/`;

export const APP_VERSION = '3.5.1';
