import type { WPClient } from '../wp-client.js';

export function themeTools(client: WPClient) {
  return [
    {
      name: 'wp_list_themes',
      description: 'List all installed WordPress themes with their status (active/inactive), version, and parent theme info.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/themes');
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_search_themes',
      description: 'Search the WordPress.org theme directory for themes matching a query.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          query: { type: 'string', description: 'Search query' },
          per_page: { type: 'number', description: 'Number of results (default: 10)' },
        },
        required: ['query'],
      },
      handler: async (args: { query: string; per_page?: number }) => {
        const params = new URLSearchParams({ query: args.query });
        if (args.per_page) params.set('per_page', String(args.per_page));
        const data = await client.get(`/themes/search?${params}`);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_install_theme',
      description: 'Install a theme from WordPress.org by its slug. Optionally activate it after installation.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          slug: { type: 'string', description: 'Theme slug (e.g. "astra", "flavor")' },
          activate: { type: 'boolean', description: 'Activate after install' },
        },
        required: ['slug'],
      },
      handler: async (args: { slug: string; activate?: boolean }) => {
        const data = await client.post('/themes/install', args);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_activate_theme',
      description: 'Switch the active WordPress theme. Provide the theme slug (directory name).',
      inputSchema: {
        type: 'object' as const,
        properties: {
          slug: { type: 'string', description: 'Theme slug/directory name (e.g. "twentytwentyfour", "astra")' },
        },
        required: ['slug'],
      },
      handler: async (args: { slug: string }) => {
        const data = await client.post('/themes/activate', { slug: args.slug });
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
