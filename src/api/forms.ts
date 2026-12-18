import type {
  Form,
  GetFormsParams,
  PaginatedFormsResponse,
} from "../common/types";
import { apiFetch } from "./index";

/** Shape of the raw form records the API returns. */
interface RawForm {
  formId: number;
  formName: string | null;
  status: string | null;
}

interface RawPaginatedFormsResponse {
  items: RawForm[];
  total: number;
  page: number;
  pageSize: number;
}

/** A single form as returned by `GET /forms/:formId` / update. */
export type FormPayload = Pick<Form, "formId" | "formName" | "status">;
export interface CreatedFormResponse {
  formId: number;
}

function normalizeForm(raw: RawForm): Form {
  return {
    formId: raw.formId,
    formName: raw.formName ?? null,
    status: raw.status ?? null,
  };
}

/**
 * Fetch a server-side page of forms.
 */
export async function getForms(
  params: GetFormsParams,
): Promise<PaginatedFormsResponse> {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("pageSize", String(params.pageSize));
  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  const payload = await apiFetch<RawPaginatedFormsResponse>(
    `/forms?${query.toString()}`,
  );
  return {
    ...payload,
    items: payload.items.map(normalizeForm),
  };
}

/** `GET /forms/:formId` — the full form, used to seed the edit page. */
export async function getFormById(formId: number): Promise<FormPayload> {
  const raw = await apiFetch<RawForm>(`/forms/${formId}`);
  return normalizeForm(raw);
}

/** `POST /forms` — creates a form in the API's initial Pending state. */
export async function createForm(formName: string): Promise<CreatedFormResponse> {
  return apiFetch<CreatedFormResponse>("/forms", {
    method: "POST",
    body: JSON.stringify({ formName }),
  });
}

/**
 * `PUT /forms/:formId` — rename and/or change status.
 * The API rejects the update with 409 when the form is already
 * Approved or Rejected; the error message propagates to the caller.
 */
export async function updateForm(
  formId: number,
  payload: { formName: string; status: string },
): Promise<FormPayload> {
  const raw = await apiFetch<RawForm>(`/forms/${formId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return normalizeForm(raw);
}

/** `DELETE /forms/:formId` — resolves once the form is gone. */
export async function deleteForm(formId: number): Promise<void> {
  await apiFetch<void>(`/forms/${formId}`, { method: "DELETE" });
}
