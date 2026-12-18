import { useState } from "react";
import {
  Alert,
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { createForm } from "../api/forms";
import { createFormSchema } from "../common/formSchemas";
import * as yup from "yup";
import "./CreateForm.css";

export default function CreateForm() {
  const navigate = useNavigate();
  const [formName, setFormName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState(false);
  const [validationError, setValidationError] = useState("");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setTouched(true);

    try {
      const validated = await createFormSchema.validate({ formName });
      setValidationError("");
      setSubmitting(true);
      await createForm(validated.formName);
      navigate("/forms");
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        setValidationError(err.message);
      } else {
        setError(err instanceof Error ? err.message : "Failed to create form");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="create-form-page">
      <header className="create-form__header">
        <Typography variant="h4" component="h1">
          Create Form
        </Typography>
        <Typography color="text.secondary">
          New forms start with Pending status.
        </Typography>
      </header>

      {error ? <Alert severity="error">{error}</Alert> : null}

      <Card variant="outlined" elevation={0}>
        <CardContent>
          <Stack component="form" spacing={3} noValidate onSubmit={(event) => void handleSubmit(event)}>
            <TextField
              label="Form Name"
              value={formName}
              onChange={(event) => setFormName(event.target.value)}
              onBlur={() => setTouched(true)}
              error={Boolean(touched && validationError)}
              helperText={touched && validationError ? validationError : "1 to 100 characters"}
              required
              fullWidth
              disabled={submitting}
            />
            <Stack direction="row" spacing={1.5} sx={{ justifyContent: "flex-end" }}>
              <Button component={Link} to="/forms" variant="text">
                Cancel
              </Button>
              <Button type="submit" variant="contained" disabled={submitting}>
                {submitting ? "Creating…" : "Create Form"}
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </section>
  );
}
