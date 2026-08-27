import type { WPClient } from '../wp-client.js';

export function contentTools(client: WPClient) {
  return [
    {
      name: 'wp_list_content',
      description: 'List WordPress content (posts, pages, products, or any custom post type). Supports search, pagination, and filtering by status.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          type: { type: 'string', description: 'Post type: "post", "page", "product", or any custom post type' },
          status: { type: 'string', description: 'Filter by status: "publish", "draft", "pending", "private", "trash", "any" (default: "any")' },
          search: { type: 'string', description: 'Search query to filter content' },
          per_page: { type: 'number', description: 'Items per page (default: 20)' },
          page: { type: 'number', description: 'Page number (default: 1)' },
          orderby: { type: 'string', description: 'Order by: "date", "title", "modified", "menu_order" (default: "date")' },
          order: { type: 'string', description: '"ASC" or "DESC" (default: "DESC")' },
          category: { type: 'string', description: 'Filter by category slug' },
        },
        required: ['type'],
      },
      handler: async (args: Record<string, unknown>) => {
        const type = args.type as string;
        const params: Record<string, string> = {};
        for (const [key, value] of Object.entries(args)) {
          if (key !== 'type' && value !== undefined) {
            params[key] = String(value);
          }
        }
        const data = await client.get(`/content/${type}`, params);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_get_content',
      description: 'Get a single WordPress content item by ID with full details including content, meta fields, categories, tags, and WooCommerce product data if applicable.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          type: { type: 'string', description: 'Post type: "post", "page", "product"' },
          id: { type: 'number', description: 'Post ID' },
        },
        required: ['type', 'id'],
      },
      handler: async (args: { type: string; id: number }) => {
        const data = await client.get(`/content/${args.type}/${args.id}`);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_create_content',
      description: 'Create a new WordPress post, page, or product. For WooCommerce products, you can set prices, SKU, stock, etc.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          type: { type: 'string', description: 'Post type: "post", "page", "product"' },
          title: { type: 'string', description: 'Content title' },
          content: { type: 'string', description: 'HTML content body' },
          excerpt: { type: 'string', description: 'Short excerpt/summary' },
          status: { type: 'string', description: '"draft", "publish", "pending", "private" (default: "draft")' },
          slug: { type: 'string', description: 'URL slug' },
          categories: { type: 'array', items: { type: 'number' }, description: 'Category IDs' },
          tags: { type: 'array', items: { type: 'string' }, description: 'Tag names' },
          meta: { type: 'object', description: 'Custom meta fields as key-value pairs' },
          featured_image_id: { type: 'number', description: 'Media ID for featured image' },
          parent: { type: 'number', description: 'Parent page/post ID' },
          menu_order: { type: 'number', description: 'Menu order (for pages)' },
          regular_price: { type: 'string', description: 'WooCommerce: regular price' },
          sale_price: { type: 'string', description: 'WooCommerce: sale price' },
          sku: { type: 'string', description: 'WooCommerce: product SKU' },
          stock_quantity: { type: 'number', description: 'WooCommerce: stock quantity' },
          stock_status: { type: 'string', description: 'WooCommerce: "instock", "outofstock", "onbackorder"' },
          weight: { type: 'string', description: 'WooCommerce: product weight' },
          virtual: { type: 'boolean', description: 'WooCommerce: virtual product' },
          downloadable: { type: 'boolean', description: 'WooCommerce: downloadable product' },
          product_categories: { type: 'array', items: { type: 'string' }, description: 'WooCommerce: product category names' },
        },
        required: ['type', 'title'],
      },
      handler: async (args: Record<string, unknown>) => {
        const type = args.type as string;
        const body = { ...args };
        delete body.type;
        const data = await client.post(`/content/${type}`, body);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_update_content',
      description: 'Update an existing WordPress post, page, or product. Only provide the fields you want to change.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          type: { type: 'string', description: 'Post type' },
          id: { type: 'number', description: 'Post ID to update' },
          title: { type: 'string', description: 'New title' },
          content: { type: 'string', description: 'New HTML content' },
          excerpt: { type: 'string', description: 'New excerpt' },
          status: { type: 'string', description: 'New status' },
          slug: { type: 'string', description: 'New URL slug' },
          categories: { type: 'array', items: { type: 'number' }, description: 'Category IDs' },
          tags: { type: 'array', items: { type: 'string' }, description: 'Tag names' },
          meta: { type: 'object', description: 'Meta fields to update' },
          featured_image_id: { type: 'number', description: 'Media ID for featured image' },
          regular_price: { type: 'string', description: 'WooCommerce: regular price' },
          sale_price: { type: 'string', description: 'WooCommerce: sale price' },
          sku: { type: 'string', description: 'WooCommerce: SKU' },
          stock_quantity: { type: 'number', description: 'WooCommerce: stock quantity' },
        },
        required: ['type', 'id'],
      },
      handler: async (args: Record<string, unknown>) => {
        const type = args.type as string;
        const id = args.id as number;
        const body = { ...args };
        delete body.type;
        delete body.id;
        const data = await client.put(`/content/${type}/${id}`, body);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_delete_content',
      description: 'Delete a WordPress post, page, or product. By default moves to trash; use force=true to permanently delete.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          type: { type: 'string', description: 'Post type' },
          id: { type: 'number', description: 'Post ID to delete' },
          force: { type: 'boolean', description: 'Permanently delete instead of trashing (default: false)' },
        },
        required: ['type', 'id'],
      },
      handler: async (args: { type: string; id: number; force?: boolean }) => {
        const params: Record<string, string> = {};
        if (args.force) params.force = 'true';
        const data = await client.del(`/content/${args.type}/${args.id}`, { force: args.force });
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
