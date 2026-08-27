import { createHmac } from 'node:crypto';
import type { SiteConfig } from './config.js';

export class WPClient {
  constructor(private config: SiteConfig) {}

  private sign(method: string, path: string, body: string): { timestamp: string; signature: string } {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const stringToSign = timestamp + method + path + body;
    const signature = createHmac('sha256', this.config.secret)
      .update(stringToSign)
      .digest('hex');
    return { timestamp, signature };
  }

  async request<T = unknown>(
    method: string,
    endpoint: string,
    body?: Record<string, unknown>
  ): Promise<T> {
    const route = `/wp-ai-assistant/v1${endpoint}`;
    const url = `${this.config.url}/wp-json${route}`;
    const bodyStr = body ? JSON.stringify(body) : '';

    const { timestamp, signature } = this.sign(method, route, bodyStr);

    const headers: Record<string, string> = {
      'X-WPAIA-Timestamp': timestamp,
      'X-WPAIA-Signature': signature,
      'X-WPAIA-Key-ID': this.config.keyId,
      'Content-Type': 'application/json',
      'User-Agent': 'WP-AI-Assistant-MCP/1.0',
    };

    const response = await fetch(url, {
      method,
      headers,
      body: bodyStr || undefined,
    });

    const data = await response.json() as { success?: boolean; data?: T; message?: string; code?: string };

    if (!response.ok) {
      const message = data.message || `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(message);
    }

    if (data.success === false) {
      throw new Error(data.message || 'Unknown API error');
    }

    return (data.data ?? data) as T;
  }

  async get<T = unknown>(endpoint: string, params?: Record<string, string>): Promise<T> {
    let url = endpoint;
    if (params) {
      const searchParams = new URLSearchParams(params);
      url += (url.includes('?') ? '&' : '?') + searchParams.toString();
    }
    return this.request<T>('GET', url);
  }

  async post<T = unknown>(endpoint: string, body?: Record<string, unknown>): Promise<T> {
    return this.request<T>('POST', endpoint, body);
  }

  async put<T = unknown>(endpoint: string, body?: Record<string, unknown>): Promise<T> {
    return this.request<T>('PUT', endpoint, body);
  }

  async del<T = unknown>(endpoint: string, body?: Record<string, unknown>): Promise<T> {
    return this.request<T>('DELETE', endpoint, body);
  }
}
