/**
 * Every downstream call the gateway makes gets wrapped in this shape.
 * Instead of one failing service throwing away the whole response,
 * the gateway returns `ok: false` for that one slice and keeps the
 * rest of the payload intact.
 */
export interface ServiceResult<T> {
  service: string;
  ok: boolean;
  data: T | null;
  error?: string;
  durationMs: number;
}
