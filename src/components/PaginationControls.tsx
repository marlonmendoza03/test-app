import { useMemo } from "react";
import { Pagination, TablePagination } from "@mui/material";
import MenuItem, { type MenuItemProps } from "@mui/material/MenuItem";
import type { TablePaginationActionsProps } from "@mui/material/TablePaginationActions";

type NumberedPaginationActionsProps = Pick<
  TablePaginationActionsProps,
  "count" | "page" | "rowsPerPage" | "onPageChange"
>;

function NumberedPaginationActions({
  count,
  page,
  rowsPerPage,
  onPageChange,
}: NumberedPaginationActionsProps) {
  const pageCount = Math.max(1, Math.ceil(count / Math.max(rowsPerPage, 1)));

  return (
    <Pagination
      count={pageCount}
      page={Math.min(page + 1, pageCount)}
      onChange={(_event, value) => onPageChange(null, value - 1)}
      showFirstButton
      showLastButton
      size="small"
      sx={{ flexShrink: 0 }}
    />
  );
}

interface PaginationControlsProps {
  page: number;
  pageSize: number;
  total: number;
  pageOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

/**
 * Reusable server-side pagination controls:
 * page-size selector + previous/next and page numbers.
 * `total` is the server-reported item count.
 */
export default function PaginationControls({
  page,
  pageSize,
  total,
  pageOptions = [5, 10, 25, 50],
  onPageChange,
  onPageSizeChange,
}: PaginationControlsProps) {
  const count = Math.max(total, 0);
  const maxPage = Math.max(1, Math.ceil(count / Math.max(pageSize, 1)));
  const PageSizeMenuItem = useMemo(() => {
    function MenuItemWithCountLimit(props: MenuItemProps) {
      return (
        <MenuItem
          {...props}
          disabled={Number(props.children) > count}
        />
      );
    }

    return MenuItemWithCountLimit;
  }, [count]);

  return (
    <div>
      <TablePagination
        component="div"
        count={count}
        page={Math.min(page - 1, maxPage - 1)}
        onPageChange={(_event, newPage) => onPageChange(newPage + 1)}
        rowsPerPage={pageSize}
        rowsPerPageOptions={pageOptions}
        onRowsPerPageChange={(event) => onPageSizeChange(Number(event.target.value))}
        slotProps={{
          select: { disabled: !pageOptions.some((option) => option <= count) },
        }}
        slots={{ menuItem: PageSizeMenuItem }}
        ActionsComponent={NumberedPaginationActions}
      />
    </div>
  );
}
