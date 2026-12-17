import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface EntriesPaginationProps {
  currentPage: number;
  totalPages: number;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

function buildPageList(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 6) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];

  if (current > 3) {
    pages.push('ellipsis');
  }

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  if (current < total - 2) {
    pages.push('ellipsis');
  }

  pages.push(total);
  return pages;
}

export const EntriesPagination: React.FC<EntriesPaginationProps> = ({
  currentPage,
  totalPages,
  disabled = false,
  onPageChange,
}) => {
  if (totalPages <= 1) {
    return null;
  }

  const pages = buildPageList(currentPage, totalPages);

  return (
    <nav className="ks-pagination-bar" aria-label="Entries pagination">
      <button
        type="button"
        className="ks-page-btn"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={disabled || currentPage <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>

      {pages.map((item, idx) =>
        item === 'ellipsis' ? (
          <span
            key={`ellipsis-${idx}`}
            className="ks-page-btn"
            style={{
              cursor: 'default',
              border: '1px solid #d0d5dd',
              borderRadius: 4,
              height: 28,
              minWidth: 28,
            }}
          >
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            className={`ks-page-btn ${item === currentPage ? 'active' : ''}`}
            onClick={() => onPageChange(item)}
            disabled={disabled}
            aria-current={item === currentPage ? 'page' : undefined}
          >
            {item}
          </button>
        )
      )}

      <button
        type="button"
        className="ks-page-btn"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={disabled || currentPage >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
};
