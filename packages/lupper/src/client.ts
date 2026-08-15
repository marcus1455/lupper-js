import { errorFromResponse, LupperError } from './error.js';

export type LupperClientOptions = {
  apiKey: string;
  /** Defaults to https://app.lupper.se */
  baseUrl?: string;
  fetch?: typeof fetch;
};

export class LupperClient {
  readonly apiKey: string;
  readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: LupperClientOptions) {
    const apiKey = options.apiKey?.trim();
    if (!apiKey) {
      throw new LupperError({
        message: 'apiKey is required',
        status: 401,
        code: 'auth_error',
      });
    }
    this.apiKey = apiKey;
    this.baseUrl = (options.baseUrl || 'https://app.lupper.se').replace(/\/$/, '');
    this.fetchImpl = options.fetch || globalThis.fetch.bind(globalThis);
  }

  async request<T>(
    method: string,
    path: string,
    options: { query?: Record<string, unknown>; body?: unknown } = {}
  ): Promise<T> {
    const url = new URL(path, `${this.baseUrl}/`);
    if (options.query) {
      for (const [key, value] of Object.entries(options.query)) {
        if (value === undefined || value === null || value === '') continue;
        url.searchParams.set(key, String(value));
      }
    }

    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.apiKey}`,
      Accept: 'application/json',
      'User-Agent': 'lupper-node/0.1.0',
    };
    const init: RequestInit = { method, headers };
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      init.body = JSON.stringify(options.body);
    }

    const response = await this.fetchImpl(url, init);
    const requestId = response.headers.get('x-request-id') || undefined;
    const text = await response.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = { message: text };
      }
    }

    if (!response.ok) {
      throw errorFromResponse(response.status, parsed, requestId);
    }

    return parsed as T;
  }
}
