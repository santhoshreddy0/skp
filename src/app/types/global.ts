export type ApiError = { status: number; message: string; details?: unknown };
export type ApiResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ApiError };
export type Paginated<T> = {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
};
