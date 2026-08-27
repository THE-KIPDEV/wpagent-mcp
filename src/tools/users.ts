import type { WPClient } from '../wp-client.js';

export function userTools(client: WPClient) {
  return [
    {
      name: 'wp_list_users',
      description: 'List WordPress users with optional filtering by role, search query, and pagination.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          role: { type: 'string', description: 'Filter by role (administrator, editor, author, contributor, subscriber)' },
          search: { type: 'string', description: 'Search by name, email, or username' },
          per_page: { type: 'number', description: 'Items per page (default: 20)' },
          page: { type: 'number', description: 'Page number' },
          orderby: { type: 'string', description: 'Order by field' },
          order: { type: 'string', description: 'asc or desc' },
        },
      },
      handler: async (args: Record<string, unknown>) => {
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(args)) {
          if (v !== undefined) params.set(k, String(v));
        }
        const qs = params.toString();
        const data = await client.get(`/users${qs ? '?' + qs : ''}`);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_get_user',
      description: 'Get detailed information about a specific WordPress user by ID.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: { type: 'number', description: 'User ID' },
        },
        required: ['id'],
      },
      handler: async (args: { id: number }) => {
        const data = await client.get(`/users/${args.id}`);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_create_user',
      description: 'Create a new WordPress user with username, email, and optional role/name fields.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          username: { type: 'string', description: 'Username' },
          email: { type: 'string', description: 'Email address' },
          password: { type: 'string', description: 'Password (auto-generated if omitted)' },
          role: { type: 'string', description: 'Role (default: subscriber)' },
          first_name: { type: 'string', description: 'First name' },
          last_name: { type: 'string', description: 'Last name' },
          display_name: { type: 'string', description: 'Display name' },
        },
        required: ['username', 'email'],
      },
      handler: async (args: Record<string, unknown>) => {
        const data = await client.post('/users', args);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_update_user',
      description: 'Update an existing WordPress user (email, role, name fields).',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: { type: 'number', description: 'User ID' },
          email: { type: 'string', description: 'New email' },
          role: { type: 'string', description: 'New role' },
          first_name: { type: 'string', description: 'First name' },
          last_name: { type: 'string', description: 'Last name' },
          display_name: { type: 'string', description: 'Display name' },
        },
        required: ['id'],
      },
      handler: async (args: { id: number; [key: string]: unknown }) => {
        const { id, ...body } = args;
        const data = await client.put(`/users/${id}`, body);
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
