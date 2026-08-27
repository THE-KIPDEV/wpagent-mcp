import type { WPClient } from '../wp-client.js';

export function siteTools(client: WPClient) {
  return [
    {
      name: 'wp_site_info',
      description: 'Get comprehensive WordPress site information including version, plugins, theme, post types, WooCommerce status, and server details.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/site/info');
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_site_health',
      description: 'Check if the WordPress site is reachable and the WP AI Assistant plugin is active.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/site/health');
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
