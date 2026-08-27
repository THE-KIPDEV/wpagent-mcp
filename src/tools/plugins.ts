import type { WPClient } from '../wp-client.js';

export function pluginTools(client: WPClient) {
  return [
    {
      name: 'wp_list_plugins',
      description: 'List all installed WordPress plugins with their status (active/inactive), version, and update availability.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/plugins');
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_search_plugins',
      description: 'Search the WordPress.org plugin directory. Use this to find plugins by name or keyword before installing them.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          query: { type: 'string', description: 'Search query (e.g. "woocommerce", "seo", "contact form")' },
          per_page: { type: 'number', description: 'Number of results (default: 10)' },
        },
        required: ['query'],
      },
      handler: async (args: { query: string; per_page?: number }) => {
        const params: Record<string, string> = { query: args.query };
        if (args.per_page) params.per_page = args.per_page.toString();
        const data = await client.get('/plugins/search', params);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_install_plugin',
      description: 'Install a plugin from the WordPress.org repository by its slug. Optionally activate it immediately after installation.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          slug: { type: 'string', description: 'Plugin slug from WordPress.org (e.g. "woocommerce", "yoast-seo")' },
          activate: { type: 'boolean', description: 'Activate the plugin after installation (default: false)' },
        },
        required: ['slug'],
      },
      handler: async (args: { slug: string; activate?: boolean }) => {
        const data = await client.post('/plugins/install', {
          slug: args.slug,
          activate: args.activate ?? false,
        });
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_activate_plugin',
      description: 'Activate an installed WordPress plugin. You can provide the plugin file path (e.g. "woocommerce/woocommerce.php"), slug (e.g. "woocommerce"), or name.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          plugin: { type: 'string', description: 'Plugin file path, slug, or name' },
        },
        required: ['plugin'],
      },
      handler: async (args: { plugin: string }) => {
        const data = await client.post('/plugins/activate', { plugin: args.plugin });
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_deactivate_plugin',
      description: 'Deactivate an active WordPress plugin.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          plugin: { type: 'string', description: 'Plugin file path, slug, or name' },
        },
        required: ['plugin'],
      },
      handler: async (args: { plugin: string }) => {
        const data = await client.post('/plugins/deactivate', { plugin: args.plugin });
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_delete_plugin',
      description: 'Delete a WordPress plugin (deactivates it first if active). This permanently removes the plugin files.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          plugin: { type: 'string', description: 'Plugin file path, slug, or name' },
        },
        required: ['plugin'],
      },
      handler: async (args: { plugin: string }) => {
        const data = await client.post('/plugins/delete', { plugin: args.plugin });
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_update_plugin',
      description: 'Update a WordPress plugin to the latest version from WordPress.org.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          plugin: { type: 'string', description: 'Plugin file path, slug, or name' },
        },
        required: ['plugin'],
      },
      handler: async (args: { plugin: string }) => {
        const data = await client.post('/plugins/update', { plugin: args.plugin });
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
