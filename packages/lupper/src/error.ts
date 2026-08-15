export class LupperError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId?: string;

  constructor(input: { message: string; status: number; code: string; requestId?: string }) {
    super(input.message);
    this.name = 'LupperError';
    this.status = input.status;
    this.code = input.code;
    this.requestId = input.requestId;
  }
}

export function errorFromResponse(status: number, body: unknown, requestId?: string): LupperError {
  const payload = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  const message =
    typeof payload.message === 'string'
      ? payload.message
      : `Lupper API request failed (${status})`;
  const code = typeof payload.error === 'string' ? payload.error : 'API_ERROR';
  return new LupperError({ message, status, code, requestId });
}
