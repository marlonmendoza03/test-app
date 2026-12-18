import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  InputAdornment,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { Link } from "react-router-dom";
import { getForms } from "../api/forms";
import PaginationControls from "../components/PaginationControls";
import type { Form, PaginatedFormsResponse, FormStatus } from "../common/types";
import { useDebounce } from "../hooks/useDebounce";
import "./Forms.css";

const EMPTY_DATA: PaginatedFormsResponse = {
  items: [],
  total: 0,
  page: 1,
  pageSize: 10,
};

function statusColor(status: string | null): "default" | "success" | "warning" | "error" {
  switch ((status as FormStatus | null)?.toLowerCase()) {
    case "approved":
      return "success";
    case "rejected":
      return "error";
    case "pending":
      return "warning";
    default:
      return "default";
  }
}

interface FormsProps {
  actionMode?: "update" | "delete";
}

export default function Forms({ actionMode }: FormsProps) {
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 500);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [data, setData] = useState<PaginatedFormsResponse>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sync table data with the API (external system).
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- loading mirrors the in-flight request
    setLoading(true);
    setError(null);
    getForms({ page, pageSize, search: debouncedSearch })
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load forms");
          setData(EMPTY_DATA);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, page, pageSize]);

  const items: Form[] = useMemo(
    () => data.items.slice(0, pageSize),
    [data, pageSize],
  );
  const isEmpty = !loading && !error && items.length === 0;

  return (
    <div className="forms-page">
      <header className="forms-page__header">
        <Typography variant="h4" component="h1">
          {actionMode === "update"
            ? "Update Form"
            : actionMode === "delete"
              ? "Delete Form"
              : "Forms"}
        </Typography>
        <TextField
          size="small"
          placeholder="Search forms"
          value={searchInput}
          onChange={(event) => {
            setSearchInput(event.target.value);
            setPage(1);
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
              "aria-label": "Search forms",
            },
          }}
          sx={{ width: { xs: "100%", sm: "20rem" } }}
        />
      </header>

      {error ? (
        <Alert severity="error">
          Could not load forms. {error}
        </Alert>
      ) : null}

      <Card variant="outlined" elevation={0}>
        <CardContent>
          <Table size="small" sx={{ borderSpacing: 0 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 96 }}>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell align="right" sx={{ width: 140 }}>
                  Status
                </TableCell>
                {actionMode ? (
                  <TableCell align="center" sx={{ width: 110 }}>
                    Actions
                  </TableCell>
                ) : null}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                Array.from({ length: Math.min(pageSize, 5) }).map(
                  (_, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Skeleton width={40} />
                      </TableCell>
                      <TableCell>
                        <Skeleton width="60%" />
                      </TableCell>
                      <TableCell align="right">
                        <Skeleton width={80} />
                      </TableCell>
                    </TableRow>
                  ),
                )
              ) : isEmpty ? (
                <TableRow>
                  <TableCell colSpan={actionMode ? 4 : 3} sx={{ py: 4 }}>
                    <Typography color="text.secondary">
                      {searchInput.trim()
                        ? `No forms match “${searchInput.trim()}”.`
                        : "No forms yet. New forms will appear here."}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                items.map((form) => (
                  <TableRow key={form.formId} hover>
                    <TableCell>{form.formId}</TableCell>
                    <TableCell>
                      {form.formName ?? "—"}
                    </TableCell>
                    <TableCell align="right">
                      <Chip
                        size="small"
                        label={form.status ?? "Unknown"}
                        color={statusColor(form.status)}
                        variant={form.status ? "filled" : "outlined"}
                      />
                    </TableCell>
                    {actionMode ? (
                      <TableCell align="center">
                        <Button
                          component={Link}
                          to={`/forms/${form.formId}`}
                          size="small"
                          variant="outlined"
                        >
                          {actionMode === "delete" ? "Delete" : "Edit"}
                        </Button>
                      </TableCell>
                    ) : null}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {data.total > 0 ? (
            <Stack component="div" sx={{ mt: 2 }}>
              <PaginationControls
                page={page}
                pageSize={pageSize}
                total={data.total}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            </Stack>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
