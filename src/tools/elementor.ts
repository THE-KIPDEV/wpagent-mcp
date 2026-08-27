import type { WPClient } from '../wp-client.js';

export function elementorTools(client: WPClient) {
  return [
    {
      name: 'wp_elementor_status',
      description: 'Check if Elementor is active and get its version.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/elementor/status');
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_elementor_get_page',
      description:
        'Get the Elementor data for a page/post by its ID. Returns the full element tree (sections > columns > widgets), page settings, and metadata. Use this to understand the current structure before making modifications.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: { type: 'number', description: 'The WordPress post/page ID' },
        },
        required: ['id'],
      },
      handler: async (args: { id: number }) => {
        const data = await client.get(`/elementor/page/${args.id}`);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_elementor_update_page',
      description:
        'Update the Elementor data for a page/post. Send the full element tree as JSON. The structure follows Elementor\'s hierarchy: sections (elType: "section") contain columns (elType: "column") which contain widgets (elType: "widget", widgetType: "heading"|"text-editor"|"image"|etc.). Each element has an "id" (8-char hex), "settings" object, and "elements" array for children. Always read the page first with wp_elementor_get_page to understand the current structure.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: { type: 'number', description: 'The WordPress post/page ID' },
          elements: {
            type: 'array',
            description: 'The full Elementor element tree (array of sections)',
          },
          page_settings: {
            type: 'object',
            description: 'Optional page-level settings (layout, background, etc.)',
          },
        },
        required: ['id', 'elements'],
      },
      handler: async (args: { id: number; elements: unknown[]; page_settings?: Record<string, unknown> }) => {
        const body: Record<string, unknown> = { elements: args.elements };
        if (args.page_settings) body.page_settings = args.page_settings;
        const data = await client.post(`/elementor/page/${args.id}`, body);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_elementor_list_templates',
      description: 'List all saved Elementor templates (sections, pages, headers, footers, etc.).',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/elementor/templates');
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_elementor_widget_types',
      description:
        'List all available Elementor widget types with their names, titles, icons, and categories. Use this to know which widgets you can use when building pages.',
      inputSchema: {
        type: 'object' as const,
        properties: {},
      },
      handler: async () => {
        const data = await client.get('/elementor/widgets');
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
