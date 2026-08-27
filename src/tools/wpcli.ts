import type { WPClient } from '../wp-client.js';

export function wpcliTools(client: WPClient) {
  return [
    {
      name: 'wp_cli_execute',
      description:
        'Execute a WP-CLI command. Deny by default: only allowlisted commands run (cache, comment, core, cron, language, media, menu, option, plugin, post, rewrite, role, sidebar, site, term, theme, transient, user, widget). db, eval, eval-file, shell, server, config and package are refused, as are the --require, --exec, --ssh, --http and --path flags. Quote any value containing shell metacharacters. The feature is off unless the site owner set WPAIA_ENABLE_WPCLI in wp-config.php — call wp_cli_status first. Do NOT include the "wp" prefix (e.g., "plugin list", "cache flush").',
      inputSchema: {
        type: 'object' as const,
        properties: {
          command: {
            type: 'string',
            description: 'The WP-CLI command to execute without the "wp" prefix (e.g., "plugin list", "cache flush", "rewrite flush")',
          },
        },
        required: ['command'],
      },
      handler: async (args: { command: string }) => {
        const data = await client.post('/wpcli/execute', { command: args.command });
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_cli_list_commands',
      description:
        'List the allowlisted WP-CLI commands and their permitted subcommands, plus the refused global flags. Anything absent from the list is refused.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/wpcli/commands');
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_cli_status',
      description:
        'Check WP-CLI availability. Returns whether the feature is enabled in wp-config.php, whether proc_open is available, the WP-CLI path and version. Call this before any WP-CLI command.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/wpcli/status');
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
