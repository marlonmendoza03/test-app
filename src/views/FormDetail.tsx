import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import { getFormById, updateForm, deleteForm, type FormPayload } from "../api/forms";
import * as yup from "yup";
import { updateFormSchema, FORM_STATUSES, isFinalStatus } from "../common/formSchemas";
import "./FormDetail.css";

export default function FormDetail() {
  const { formId: formIdParam } = useParams<{ formId: string }>();
  const navigate = useNavigate();
  const formId = Number(formIdParam);

  const [formName, setFormName] = useState("");
  const [status, setStatus] = useState<string>("Pending");
  const [persistedStatus, setPersistedStatus] = useState<string>("Pending");

  // Yup validation errors keyed by field name
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const [initialLoading, setInitialLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // Load form on mount
  useEffect(() => {
    let cancelled = false;
    if (!Number.isSafeInteger(formId) || formId < 1) {
      setInitialLoading(false);
      setError("Invalid form ID");
      return;
    }

    setInitialLoading(true);
    setError(null);

    getFormById(formId)
      .then((data: FormPayload) => {
        if (!cancelled) {
          setFormName(data.formName ?? "");
          setStatus(data.status ?? "Pending");
          setPersistedStatus(data.status ?? "Pending");
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load form");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setInitialLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [formId]);

  // Validate form with Yup
  async function validateField(field: "formName" | "status", nameVal: string, statusVal: string) {
    try {
      await updateFormSchema.validateAt(field, { formName: nameVal, status: statusVal });
      setErrors((prev) => ({ ...prev, [field]: "" }));
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        setErrors((prev) => ({ ...prev, [field]: err.message }));
      }
    }
  }

  const handleNameChange = (val: string) => {
    setFormName(val);
    setTouched((prev) => ({ ...prev, formName: true }));
    validateField("formName", val, status);
  };

  const handleStatusChange = (val: string) => {
    setStatus(val);
    setTouched((prev) => ({ ...prev, status: true }));
    validateField("status", formName, val);
  };

  const handleBlur = (field: "formName" | "status") => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field, formName, status);
  };

  const isTerminal = isFinalStatus(persistedStatus);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    // Validate entire schema
    try {
      await updateFormSchema.validate({ formName, status }, { abortEarly: false });
      setErrors({});
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        const validationErrors: Record<string, string> = {};
        for (const inner of err.inner) {
          if (inner.path) {
            validationErrors[inner.path] = inner.message;
          }
        }
        setErrors(validationErrors);
        setTouched({ formName: true, status: true });
        return;
      }
    }

    setSubmitting(true);
    try {
      const updated = await updateForm(formId, {
        formName: formName.trim(),
        status,
      });
      setFormName(updated.formName ?? "");
      setStatus(updated.status ?? "Pending");
      setPersistedStatus(updated.status ?? "Pending");
      setSuccessMessage("Form updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update form");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    setDeleteConfirmOpen(false);
    setDeleting(true);
    setError(null);
    try {
      await deleteForm(formId);
      navigate("/forms", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete form");
      setDeleting(false);
    }
  }

  if (initialLoading) {
    return (
      <Box sx={{ minHeight: "60dvh", display: "grid", placeItems: "center", width: "100%" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <div className="form-detail-page">
      <header className="form-detail__header">
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate("/forms/update")}
          variant="text"
          size="small"
        >
          Back to forms
        </Button>
        <Typography variant="h4" component="h1">
          Form #{formId}
        </Typography>
      </header>

      {error ? <Alert severity="error">{error}</Alert> : null}
      {successMessage ? <Alert severity="success">{successMessage}</Alert> : null}

      {isTerminal ? (
        <Alert severity="warning">
          This form is <strong>{status}</strong>. Per API rules, approved or rejected forms cannot be updated.
        </Alert>
      ) : null}

      <Card variant="outlined" elevation={0}>
        <CardContent>
          <Stack
            component="form"
            noValidate
            onSubmit={(e) => void handleSubmit(e)}
            spacing={3}
          >
            <TextField
              label="Form Name"
              value={formName}
              onChange={(e) => handleNameChange(e.target.value)}
              onBlur={() => handleBlur("formName")}
              error={Boolean(touched.formName && errors.formName)}
              helperText={touched.formName && errors.formName ? errors.formName : "1 to 100 characters"}
              fullWidth
              required
              disabled={isTerminal || submitting || deleting}
            />

            <TextField
              select
              label="Status"
              value={status}
              onChange={(e) => handleStatusChange(e.target.value)}
              onBlur={() => handleBlur("status")}
              error={Boolean(touched.status && errors.status)}
              helperText={touched.status && errors.status ? errors.status : "Pending, Approved, or Rejected"}
              fullWidth
              required
              disabled={isTerminal || submitting || deleting}
            >
              {FORM_STATUSES.map((opt) => (
                <MenuItem key={opt} value={opt}>
                  {opt}
                </MenuItem>
              ))}
            </TextField>

            <Stack
              component="div"
              direction="row"
              spacing={2}
              sx={{ justifyContent: "space-between", alignItems: "center" }}
            >
              <Button
                variant="outlined"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => setDeleteConfirmOpen(true)}
                disabled={submitting || deleting}
              >
                Delete Form
              </Button>

              <Button
                type="submit"
                variant="contained"
                startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
                disabled={isTerminal || submitting || deleting}
              >
                {submitting ? "Saving…" : "Save Changes"}
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
      >
        <DialogTitle>Delete Form #{formId}?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete &ldquo;{formName || `Form #${formId}`}&rdquo;? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => void handleDeleteConfirm()}
            disabled={deleting}
          >
            {deleting ? "Deleting…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
