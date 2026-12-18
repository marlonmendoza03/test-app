/// <reference types="jest" />
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import FormDetail from "../../src/views/FormDetail";
import {
  getFormById,
  updateForm,
  deleteForm,
} from "../../src/api/forms";
import { AuthContext } from "../../src/hooks/authContext";
import type { AuthContextType } from "../../src/common/types";
import "@testing-library/jest-dom";

jest.mock("../../src/api/forms", () => ({
  getFormById: jest.fn(),
  updateForm: jest.fn(),
  deleteForm: jest.fn(),
}));

const mockGetFormById = getFormById as jest.MockedFunction<typeof getFormById>;
const mockUpdateForm = updateForm as jest.MockedFunction<typeof updateForm>;
const mockDeleteForm = deleteForm as jest.MockedFunction<typeof deleteForm>;

const authenticatedAuth: AuthContextType = {
  status: "authenticated",
  user: { userId: 1, userName: "alice" },
  error: null,
  login: async () => {},
  logout: async () => {},
  refresh: async () => {},
};

function renderFormDetail(formId: string, authValue: AuthContextType = authenticatedAuth) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={[`/forms/${formId}`]}>
        <Routes>
          <Route path="/forms/:formId" element={<FormDetail />} />
          <Route path="/forms" element={<div>Forms list</div>} />
          <Route path="/forms/update" element={<div>Update Form grid</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("FormDetail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("shows a loading spinner while fetching the form", () => {
    mockGetFormById.mockImplementation(() => new Promise(() => {}));
    renderFormDetail("1");
    screen.getByRole("progressbar");
  });

  it("loads and displays the form data", async () => {
    mockGetFormById.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Pending",
    });
    renderFormDetail("1");

    await waitFor(() => {
      screen.getByText("Form #1");
    });
    expect((screen.getByLabelText(/Form Name/i) as HTMLInputElement).value).toBe("My Form");
  });

  it("shows an error for an invalid form ID", async () => {
    renderFormDetail("abc");
    await waitFor(() => {
      screen.getByText("Invalid form ID");
    });
  });

  it("updates the form name when typing", async () => {
    mockGetFormById.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Pending",
    });
    renderFormDetail("1");

    await waitFor(() => {
      expect((screen.getByLabelText(/Form Name/i) as HTMLInputElement).value).toBe("My Form");
    });

    const nameInput = screen.getByLabelText(/Form Name/i) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "Updated Name" } });
    expect(nameInput.value).toBe("Updated Name");
  });

  it("changes the status when selecting from the dropdown", async () => {
    mockGetFormById.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Pending",
    });
    renderFormDetail("1");

    await waitFor(() => {
      // MUI Select renders a combobox, not a native select
      const statusSelect = screen.getByRole("combobox", { name: /status/i });
      expect(statusSelect).toBeInTheDocument();
    });

    const statusSelect = screen.getByRole("combobox", { name: /status/i });
    fireEvent.mouseDown(statusSelect);
    fireEvent.click(await screen.findByRole("option", { name: "Approved" }));

    await waitFor(() => {
      expect(statusSelect).toHaveTextContent("Approved");
    });
    expect((screen.getByLabelText(/Form Name/i) as HTMLInputElement).disabled).toBe(false);
    expect(screen.getByRole("button", { name: /Save Changes/ })).not.toBeDisabled();
  });

  it("shows validation error when form name is empty on submit", async () => {
    mockGetFormById.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Pending",
    });
    renderFormDetail("1");

    await waitFor(() => {
      expect((screen.getByLabelText(/Form Name/i) as HTMLInputElement).value).toBe("My Form");
    });

    const nameInput = screen.getByLabelText(/Form Name/i) as HTMLInputElement;
    act(() => {
      fireEvent.change(nameInput, { target: { value: "" } });
      fireEvent.blur(nameInput);
    });

    await waitFor(() => {
      screen.getByText("Form name is required");
    });
  });

  it("submits the form and shows success message", async () => {
    mockGetFormById.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Pending",
    });

    mockUpdateForm.mockResolvedValue({
      formId: 1,
      formName: "Updated Name",
      status: "Pending",
    });
    renderFormDetail("1");

    await waitFor(() => {
      expect((screen.getByLabelText(/Form Name/i) as HTMLInputElement).value).toBe("My Form");
    });

    const nameInput = screen.getByLabelText(/Form Name/i) as HTMLInputElement;
    act(() => {
      fireEvent.change(nameInput, { target: { value: "Updated Name" } });
    });

    act(() => {
      fireEvent.click(screen.getByRole("button", { name: /Save Changes/ }));
    });

    await waitFor(() => {
      expect(mockUpdateForm).toHaveBeenCalledWith(1, {
        formName: "Updated Name",
        status: "Pending",
      });
    });

    await waitFor(() => {
      screen.getByText("Form updated successfully.");
    });
  });

  it("locks editing only after a final status is saved", async () => {
    mockGetFormById.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Pending",
    });
    mockUpdateForm.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Approved",
    });
    renderFormDetail("1");

    await screen.findByText("Form #1");
    const statusSelect = screen.getByRole("combobox", { name: /status/i });
    fireEvent.mouseDown(statusSelect);
    fireEvent.click(await screen.findByRole("option", { name: "Approved" }));

    expect((screen.getByLabelText(/Form Name/i) as HTMLInputElement).disabled).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: /Save Changes/ }));

    const alerts = await screen.findAllByRole("alert");
    expect(alerts[1]).toHaveTextContent(/This form is Approved/i);
    expect((screen.getByLabelText(/Form Name/i) as HTMLInputElement).disabled).toBe(true);
  });

  it("returns to the Update Form grid from Back to forms", async () => {
    mockGetFormById.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Pending",
    });
    renderFormDetail("1");

    await screen.findByText("Form #1");
    fireEvent.click(screen.getByRole("button", { name: /Back to forms/i }));

    expect(screen.getByText("Update Form grid")).toBeInTheDocument();
  });

  it("disables fields when status is a final status (Approved/Rejected)", async () => {
    mockGetFormById.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Approved",
    });
    renderFormDetail("1");

    await waitFor(() => {
      screen.getByText("Form #1");
    });

    expect((screen.getByLabelText(/Form Name/i) as HTMLInputElement).disabled).toBe(true);
    expect(screen.getByRole("combobox", { name: /status/i })).toHaveAttribute("aria-disabled", "true");
    screen.getByText(/approved or rejected forms cannot be updated/i);
  });

  it("deletes the form and navigates back to /forms", async () => {
    mockGetFormById.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Pending",
    });
    mockDeleteForm.mockResolvedValue(undefined);
    renderFormDetail("1");

    await waitFor(() => {
      expect((screen.getByLabelText(/Form Name/i) as HTMLInputElement).value).toBe("My Form");
    });

    fireEvent.click(screen.getByRole("button", { name: /Delete Form/ }));
    fireEvent.click(screen.getByRole("button", { name: /^Delete$/ }));

    await waitFor(() => {
      expect(mockDeleteForm).toHaveBeenCalledWith(1);
      expect(screen.getByText("Forms list")).toBeInTheDocument();
    });
  });

  it("shows delete confirmation dialog before deleting", async () => {
    mockGetFormById.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Pending",
    });
    mockDeleteForm.mockResolvedValue(undefined);
    renderFormDetail("1");

    await waitFor(() => {
      expect((screen.getByLabelText(/Form Name/i) as HTMLInputElement).value).toBe("My Form");
    });

    fireEvent.click(screen.getByRole("button", { name: /Delete Form/ }));

    // Dialog should appear
    screen.getByRole("dialog");
    screen.getByText("Delete Form #1?");

    // Clicking Cancel should not delete
    fireEvent.click(screen.getByRole("button", { name: /Cancel/ }));
    expect(mockDeleteForm).not.toHaveBeenCalled();
  });

  it("shows an error when update fails", async () => {
    mockGetFormById.mockResolvedValue({
      formId: 1,
      formName: "My Form",
      status: "Pending",
    });
    mockUpdateForm.mockRejectedValue(new Error("Update failed"));
    renderFormDetail("1");

    await waitFor(() => {
      expect((screen.getByLabelText(/Form Name/i) as HTMLInputElement).value).toBe("My Form");
    });

    const nameInput = screen.getByLabelText(/Form Name/i) as HTMLInputElement;
    fireEvent.change(nameInput, { target: { value: "Updated Name" } });
    fireEvent.click(screen.getByRole("button", { name: /Save Changes/ }));

    await waitFor(() => {
      const alert = screen.getByRole("alert");
      expect(alert.textContent).toContain("Update failed");
    });
  });
});
