import type { WPClient } from '../wp-client.js';

export function bestPracticesTools(client: WPClient) {
  return [
    {
      name: 'wp_audit_best_practices',
      description:
        'Audit the WordPress site for best practices. Returns a checklist covering security (SSL, debug mode, file editing, admin user, XML-RPC, spam protection, security plugin), SEO (permalinks, SEO plugin), performance (caching plugin), maintenance (backups, auto-updates, WP/plugin updates), and theme (child theme). Each check includes a status (pass/fail/warning) and whether it can be auto-fixed.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/best-practices/audit');
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_fix_best_practices',
      description:
        'Apply auto-fixes for best practice issues. Currently supports fixing: "permalinks" (sets to /%postname%/) and "xmlrpc" (disables via mu-plugin). Pass an array of fix IDs to apply.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          fixes: {
            type: 'array',
            items: { type: 'string' },
            description: 'Array of check IDs to fix (e.g. ["permalinks", "xmlrpc"])',
          },
        },
        required: ['fixes'],
      },
      handler: async (args: { fixes: string[] }) => {
        const data = await client.post('/best-practices/fix', { fixes: args.fixes });
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
