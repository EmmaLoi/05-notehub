import ReactPaginateModule from 'react-paginate';
import css from './Pagination.module.css';

const ReactPaginate =
  typeof ReactPaginateModule === 'function'
    ? ReactPaginateModule
    : (ReactPaginateModule as { default: typeof ReactPaginateModule }).default;

interface PaginationProps {
  totalPages: number;
  page: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({
  totalPages,
  page,
  onPageChange,
}: PaginationProps) {
  const handlePageChange = ({ selected }: { selected: number }): void => {
    onPageChange(selected + 1);
  };

  return (
    <ReactPaginate
      pageCount={totalPages}
      pageRangeDisplayed={5}
      marginPagesDisplayed={1}
      onPageChange={handlePageChange}
      forcePage={page - 1}
      containerClassName={css.pagination}
      activeClassName={css.active}
      nextLabel="→"
      previousLabel="←"
    />
  );
}
