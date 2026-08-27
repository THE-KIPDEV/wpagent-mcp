import type { WPClient } from '../wp-client.js';

export function mediaTools(client: WPClient) {
  return [
    {
      name: 'wp_list_media',
      description: 'List media files in the WordPress media library. Can filter by MIME type (image/jpeg, video/mp4, etc.) and search by name.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          mime_type: { type: 'string', description: 'Filter by MIME type (e.g. "image", "image/jpeg", "video", "application/pdf")' },
          search: { type: 'string', description: 'Search by filename or title' },
          per_page: { type: 'number', description: 'Items per page (default: 20)' },
          page: { type: 'number', description: 'Page number (default: 1)' },
        },
      },
      handler: async (args: Record<string, unknown>) => {
        const params: Record<string, string> = {};
        for (const [key, value] of Object.entries(args)) {
          if (value !== undefined) params[key] = String(value);
        }
        const data = await client.get('/media', params);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_get_media',
      description: 'Get detailed information about a single media file including all available sizes and URLs.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: { type: 'number', description: 'Media attachment ID' },
        },
        required: ['id'],
      },
      handler: async (args: { id: number }) => {
        const data = await client.get(`/media/${args.id}`);
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_upload_media',
      description: 'Upload a file to the WordPress media library using base64-encoded data. Maximum file size: 10MB.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          data: { type: 'string', description: 'Base64-encoded file data' },
          filename: { type: 'string', description: 'Filename with extension (e.g. "photo.jpg", "document.pdf")' },
          title: { type: 'string', description: 'Media title (defaults to filename)' },
          alt: { type: 'string', description: 'Alt text for images (for SEO and accessibility)' },
        },
        required: ['data', 'filename'],
      },
      handler: async (args: { data: string; filename: string; title?: string; alt?: string }) => {
        const data = await client.post('/media/upload', {
          data: args.data,
          filename: args.filename,
          title: args.title,
          alt: args.alt,
        });
        return JSON.stringify(data, null, 2);
      },
    },
    {
      name: 'wp_delete_media',
      description: 'Delete a media file from the WordPress media library.',
      inputSchema: {
        type: 'object' as const,
        properties: {
          id: { type: 'number', description: 'Media attachment ID' },
          force: { type: 'boolean', description: 'Permanently delete (default: false)' },
        },
        required: ['id'],
      },
      handler: async (args: { id: number; force?: boolean }) => {
        const data = await client.del(`/media/${args.id}`, { force: args.force });
        return JSON.stringify(data, null, 2);
      },
    },
  ];
}
