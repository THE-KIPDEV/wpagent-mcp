export interface SiteConfig {
  url: string;
  keyId: string;
  secret: string;
  label?: string;
}

export function loadConfig(): SiteConfig {
  const url = process.env.WP_SITE_URL;
  const keyId = process.env.WP_API_KEY_ID;
  const secret = process.env.WP_API_SECRET;

  if (!url || !keyId || !secret) {
    throw new Error(
      'Missing required environment variables: WP_SITE_URL, WP_API_KEY_ID, WP_API_SECRET'
    );
  }

  return {
    url: url.replace(/\/+$/, ''),
    keyId,
    secret,
    label: process.env.WP_SITE_LABEL || new URL(url).hostname,
  };
}
