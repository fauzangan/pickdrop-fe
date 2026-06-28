// Mirrors the backend pagination envelope (src/lib/pagination.ts → buildPageMeta).
// Every list endpoint returns { data, meta }.

export interface PageMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

// Page controls shared by every list filter (mirrors the backend PaginationQuerySchema).
export interface PageParams {
  page?: number;
  pageSize?: number;
}
