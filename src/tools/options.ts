import type { WPClient } from '../wp-client.js';

export function optionTools(client: WPClient) {
  return [
    {
      name: 'wp_get_option',
      description: 'Get a single WordPress option value by key. Common options: blogname, blogdescription, timezone_string, date_format, time_format, permalink_structure, posts_per_page, etc.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          key: { type: 'string', description: 'Option key (e.g. "blogname", "timezone_string", "permalink_structure")' },
        },
        required: ['key'],
      },
      handler: async (args: { key: string }) => {
        const data = await client.get(`/options/${args.key}`);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_get_options_batch',
      description: 'Get multiple WordPress options at once. Provide a comma-separated list of option keys.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          keys: { type: 'string', description: 'Comma-separated option keys (e.g. "blogname,blogdescription,timezone_string")' },
        },
        required: ['keys'],
      },
      handler: async (args: { keys: string }) => {
        const data = await client.get('/options', { keys: args.keys });
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_set_options',
      description: 'Set one or more WordPress options. Provide an object of key-value pairs. Note: some sensitive options (siteurl, admin_email, etc.) are blocked for security.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          options: {
            type: 'object',
            description: 'Key-value pairs of options to set (e.g. {"blogname": "My Site", "timezone_string": "Europe/Paris"})',
          },
        },
        required: ['options'],
      },
      handler: async (args: { options: Record<string, unknown> }) => {
        const data = await client.post('/options', { options: args.options });
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_delete_option',
      description: 'Delete a WordPress option by key.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          key: { type: 'string', description: 'Option key to delete' },
        },
        required: ['key'],
      },
      handler: async (args: { key: string }) => {
        const data = await client.del(`/options/${args.key}`);
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
