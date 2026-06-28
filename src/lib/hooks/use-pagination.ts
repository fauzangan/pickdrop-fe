"use client";

import { useCallback, useState } from "react";

/** Default rows per page — mirrors the backend PaginationQuerySchema default. */
export const DEFAULT_PAGE_SIZE = 5;

/** Selectable rows-per-page values shown in the pagination dropdown. */
export const PAGE_SIZE_OPTIONS = [5, 10, 20, 50, 100];

/**
 * Page + page-size state for a paginated list. Changing the page size resets to
 * the first page (the old offset would otherwise point past the new range).
 */
export function usePagination(initialPageSize: number = DEFAULT_PAGE_SIZE) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeState] = useState(initialPageSize);

  const setPageSize = useCallback((size: number) => {
    setPageSizeState(size);
    setPage(1);
  }, []);

  return { page, setPage, pageSize, setPageSize };
}
