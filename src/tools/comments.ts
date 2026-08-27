import type { WPClient } from '../wp-client.js';

export function commentTools(client: WPClient) {
  return [
    {
      name: 'wp_list_comments',
      description: 'List comments with optional filtering by status (approve, hold, spam, trash, all), post ID, and search.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          status: { type: 'string', description: 'Filter by status: approve, hold, spam, trash, all (default: all)' },
          post_id: { type: 'number', description: 'Filter by post ID' },
          search: { type: 'string', description: 'Search in comment content or author' },
          per_page: { type: 'number', description: 'Items per page (default: 20)' },
          page: { type: 'number', description: 'Page number' },
        },
      },
      handler: async (args: Record<string, unknown>) => {
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(args)) {
          if (v !== undefined) params.set(k, String(v));
        }
        const qs = params.toString();
        const data = await client.get(`/comments${qs ? '?' + qs : ''}`);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_get_comment',
      description: 'Get a single comment with full details by its ID.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: { type: 'number', description: 'Comment ID' },
        },
        required: ['id'],
      },
      handler: async (args: { id: number }) => {
        const data = await client.get(`/comments/${args.id}`);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_update_comment_status',
      description: 'Change a comment status: approve, hold (unapprove), spam, or trash.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: { type: 'number', description: 'Comment ID' },
          status: { type: 'string', description: 'New status: approve, hold, spam, trash' },
        },
        required: ['id', 'status'],
      },
      handler: async (args: { id: number; status: string }) => {
        const data = await client.post(`/comments/${args.id}/status`, { status: args.status });
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_reply_comment',
      description: 'Reply to a comment as the site administrator.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          post_id: { type: 'number', description: 'Post ID' },
          parent_id: { type: 'number', description: 'Parent comment ID to reply to' },
          content: { type: 'string', description: 'Reply content' },
        },
        required: ['post_id', 'parent_id', 'content'],
      },
      handler: async (args: { post_id: number; parent_id: number; content: string }) => {
        const data = await client.post('/comments/reply', args);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_delete_comment',
      description: 'Permanently delete a comment.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: { type: 'number', description: 'Comment ID' },
        },
        required: ['id'],
      },
      handler: async (args: { id: number }) => {
        const data = await client.del(`/comments/${args.id}`);
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
