import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import CreateForm from "../../src/views/CreateForm";
import { createForm } from "../../src/api/forms";
import "@testing-library/jest-dom";

jest.mock("../../src/api/forms", () => ({
  createForm: jest.fn(),
}));

const mockCreateForm = createForm as jest.MockedFunction<typeof createForm>;

function renderCreateForm() {
  return render(
    <MemoryRouter initialEntries={["/forms/create"]}>
      <Routes>
        <Route path="/forms/create" element={<CreateForm />} />
        <Route path="/forms" element={<h1>Forms Grid</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("CreateForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("creates a form and redirects to the Forms grid", async () => {
    mockCreateForm.mockResolvedValue({ formId: 9 });
    renderCreateForm();

    fireEvent.change(screen.getByLabelText(/form name/i), {
      target: { value: "New intake" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Form" }));

    await screen.findByRole("heading", { name: "Forms Grid" });
    expect(mockCreateForm).toHaveBeenCalledWith("New intake");
  });

  it("shows validation feedback without calling the API for an empty name", async () => {
    renderCreateForm();
    fireEvent.click(screen.getByRole("button", { name: "Create Form" }));

    expect(await screen.findByText("Form name is required")).toBeInTheDocument();
    expect(mockCreateForm).not.toHaveBeenCalled();
  });

  it("surfaces API errors", async () => {
    mockCreateForm.mockRejectedValue(new Error("Duplicate form name"));
    renderCreateForm();

    fireEvent.change(screen.getByLabelText(/form name/i), {
      target: { value: "Existing form" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Form" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Duplicate form name");
  });
});
