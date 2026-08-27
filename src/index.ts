#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { loadConfig } from './config.js';
import { WPClient } from './wp-client.js';
import { siteTools } from './tools/site.js';
import { pluginTools } from './tools/plugins.js';
import { contentTools } from './tools/content.js';
import { optionTools } from './tools/options.js';
import { themeTools } from './tools/themes.js';
import { mediaTools } from './tools/media.js';
import { woocommerceTools } from './tools/woocommerce.js';
import { bestPracticesTools } from './tools/best-practices.js';
import { elementorTools } from './tools/elementor.js';
import { wpcliTools } from './tools/wpcli.js';
import { userTools } from './tools/users.js';
import { commentTools } from './tools/comments.js';

interface ToolDef {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, unknown>;
    required?: string[];
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handler: (args: any) => Promise<string>;
}

// Lue depuis package.json plutôt que codée en dur : la version annoncée dans
// le protocole avait dérivé de celle publiée (1.1.1 contre 1.1.3), et un
// client affichait la mauvaise.
const { version: VERSION } = JSON.parse(
  readFileSync(join(__dirname, '..', 'package.json'), 'utf8')
) as { version: string };

async function main() {
  const config = loadConfig();
  const client = new WPClient(config);

  // API bas niveau volontairement : `McpServer.tool()` attend désormais des
  // schémas Zod (SDK >= 1.30) alors que nos 14 fichiers d'outils produisent du
  // JSON Schema. `setRequestHandler` accepte ce JSON Schema tel quel et n'a pas
  // bougé d'une version à l'autre.
  const server = new Server(
    { name: 'wpagent-mcp', version: VERSION },
    { capabilities: { tools: {} } }
  );

  // Collect all tools
  const allTools: ToolDef[] = [
    ...siteTools(client) as ToolDef[],
    ...pluginTools(client) as ToolDef[],
    ...contentTools(client) as ToolDef[],
    ...optionTools(client) as ToolDef[],
    ...themeTools(client) as ToolDef[],
    ...mediaTools(client) as ToolDef[],
    ...woocommerceTools(client) as ToolDef[],
    ...bestPracticesTools(client) as ToolDef[],
    ...elementorTools(client) as ToolDef[],
    ...wpcliTools(client) as ToolDef[],
    ...userTools(client) as ToolDef[],
    ...commentTools(client) as ToolDef[],
  ];

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: allTools.map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: t.inputSchema,
    })),
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const tool = allTools.find((t) => t.name === request.params.name);
    if (!tool) {
      return {
        content: [{ type: 'text' as const, text: `Unknown tool: ${request.params.name}` }],
        isError: true,
      };
    }
    try {
      const result = await tool.handler(request.params.arguments ?? {});
      return { content: [{ type: 'text' as const, text: result }] };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        content: [{ type: 'text' as const, text: `Error: ${message}` }],
        isError: true,
      };
    }
  });

  // Start the server
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
