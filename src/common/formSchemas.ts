import * as yup from "yup";
import type { FormStatus } from "./types";

/** The form statuses the API accepts (mirrors FormTypes.ts on the backend). */
export const FORM_STATUSES: readonly FormStatus[] = [
  "Pending",
  "Approved",
  "Rejected",
];

/**
 * Rules mirrored from the API's updateFormBodySchema:
 * - formName: 1–100 characters, required
 * - status: one of Pending / Approved / Rejected, required
 *
 * The controller trims formName server-side, so we trim here too so the
 * client and server agree on what gets sent.
 */
export const updateFormSchema = yup.object({
  formName: yup
    .string()
    .trim()
    .required("Form name is required")
    .min(1, "Form name must be 1 to 100 characters")
    .max(100, "Form name must be 1 to 100 characters"),
  status: yup
    .string()
    .oneOf(FORM_STATUSES, "Select a valid status")
    .required("Status is required"),
});

export const createFormSchema = yup.object({
  formName: yup
    .string()
    .trim()
    .required("Form name is required")
    .min(1, "Form name must be 1 to 100 characters")
    .max(100, "Form name must be 1 to 100 characters"),
});

export type UpdateFormValues = yup.InferType<typeof updateFormSchema>;
export type CreateFormValues = yup.InferType<typeof createFormSchema>;

/** True when the status is a terminal state the API will refuse to update. */
export function isFinalStatus(status: FormStatus | string | null | undefined): boolean {
  const normalized = status?.toLowerCase();
  return normalized === "approved" || normalized === "rejected";
}
