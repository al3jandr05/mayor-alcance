"use client";

import clsx from "clsx";
import { ChevronLeft } from "lucide-react";
import { useMemo, useState } from "react";
import styles from "./Pagination.module.css";

/** Pagina una lista en memoria. Se ajusta solo si los filtros reducen el total. */
export function usePagination<T>(items: T[], pageSize = 8) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageItems = useMemo(
    () => items.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [items, currentPage, pageSize],
  );
  return { page: currentPage, setPage, totalPages, pageItems, total: items.length };
}

function getPageList(page: number, totalPages: number): (number | "…")[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set([1, 2, 3, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  const result: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) result.push("…");
    result.push(p);
  });
  return result;
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  shown: number;
  total: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, shown, total, onPageChange }: PaginationProps) {
  return (
    <nav className={styles.pagination} aria-label="Paginación">
      <p className={styles.summary}>
        Mostrando {shown} de {total}
      </p>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.arrow}
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Página anterior"
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <div className={styles.pages}>
          {getPageList(page, totalPages).map((p, i) =>
            p === "…" ? (
              <span key={`gap-${i}`} className={styles.gap}>
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                className={clsx(styles.page, p === page && styles.pageActive)}
                onClick={() => onPageChange(p)}
                aria-current={p === page ? "page" : undefined}
              >
                {p}
              </button>
            ),
          )}
        </div>
        <button
          type="button"
          className={styles.arrow}
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Página siguiente"
        >
          <ChevronLeft size={16} aria-hidden="true" className={styles.flip} />
        </button>
      </div>
    </nav>
  );
}
