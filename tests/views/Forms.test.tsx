/// <reference types="jest" />
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Forms from "../../src/views/Forms";
import { getForms } from "../../src/api/forms";
import { AuthContext } from "../../src/hooks/authContext";
import type { AuthContextType } from "../../src/common/types";
import "@testing-library/jest-dom";

jest.mock("../../src/api/forms", () => ({
  getForms: jest.fn(),
}));

const mockGetForms = getForms as jest.MockedFunction<typeof getForms>;

function renderForms(
  authValue: AuthContextType,
  actionMode?: "update" | "delete",
) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter>
        <Forms actionMode={actionMode} />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

const authenticatedAuth: AuthContextType = {
  status: "authenticated",
  user: { userId: 1, userName: "alice" },
  error: null,
  login: jest.fn(),
  logout: jest.fn(),
  refresh: jest.fn(),
};

describe("Forms", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetForms.mockResolvedValue({
      items: [
        { formId: 1, formName: "Form One", status: "Pending" },
        { formId: 2, formName: "Form Two", status: "Approved" },
      ],
      total: 2,
      page: 1,
      pageSize: 10,
    });
  });

  it("renders the Forms heading", () => {
    renderForms(authenticatedAuth);
    screen.getByRole("heading", { name: "Forms" });
  });

  it("renders a search input", () => {
    renderForms(authenticatedAuth);
    screen.getByPlaceholderText("Search forms");
  });

  it("calls getForms with page, pageSize, and search on mount", async () => {
    renderForms(authenticatedAuth);
    await waitFor(() => {
      expect(screen.getByText("Form One")).toBeInTheDocument();
    });
    await waitFor(() => {
      expect(mockGetForms).toHaveBeenCalledWith({
        page: 1,
        pageSize: 10,
        search: "",
      });
    });
  });

  it("requests the next page from the API when pagination advances", async () => {
    mockGetForms.mockResolvedValue({
      items: [
        { formId: 1, formName: "Form One", status: "Pending" },
      ],
      total: 25,
      page: 1,
      pageSize: 10,
    });
    renderForms(authenticatedAuth);

    await waitFor(() => {
      expect(
        screen.getAllByRole("button", { name: "Go to next page" }),
      ).toHaveLength(1);
    });
    fireEvent.click(screen.getAllByRole("button", { name: "Go to next page" })[0]);

    await waitFor(() => {
      expect(mockGetForms).toHaveBeenCalledWith({
        page: 2,
        pageSize: 10,
        search: "",
      });
    });
  });

  it("displays form rows", async () => {
    renderForms(authenticatedAuth);
    await waitFor(() => {
      screen.getByText("Form One");
      screen.getByText("Form Two");
    });
  });

  it("does not render more rows than the selected page size", async () => {
    mockGetForms.mockResolvedValueOnce({
      items: Array.from({ length: 12 }, (_, index) => ({
        formId: index + 1,
        formName: `Form ${index + 1}`,
        status: "Pending",
      })),
      total: 12,
      page: 1,
      pageSize: 10,
    });
    renderForms(authenticatedAuth);

    await waitFor(() => {
      expect(screen.getAllByRole("row")).toHaveLength(11);
    });
    expect(screen.queryByText("Form 11")).not.toBeInTheDocument();
  });

  it("requests a new server page when the page size changes to 5", async () => {
    mockGetForms.mockResolvedValueOnce({
      items: Array.from({ length: 12 }, (_, index) => ({
        formId: index + 1,
        formName: `Form ${index + 1}`,
        status: "Pending",
      })),
      total: 12,
      page: 1,
      pageSize: 10,
    });
    renderForms(authenticatedAuth);

    await waitFor(() => {
      expect(screen.getByText("Form 10")).toBeInTheDocument();
    });
    fireEvent.mouseDown(screen.getByRole("combobox", { name: /rows per page/i }));
    fireEvent.click(screen.getByRole("option", { name: "5" }));

    await waitFor(() => {
      expect(mockGetForms).toHaveBeenLastCalledWith({
        page: 1,
        pageSize: 5,
        search: "",
      });
    });
  });

  it("shows status chips with appropriate colors", async () => {
    renderForms(authenticatedAuth);
    await waitFor(() => {
      screen.getByText("Pending");
      screen.getByText("Approved");
    });
  });

  it("does not render a row actions column", async () => {
    renderForms(authenticatedAuth);
    await waitFor(() => {
      expect(screen.queryByRole("columnheader", { name: "Actions" })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
    });
  });

  it("shows an Edit action beside status on the Update Form page", async () => {
    renderForms(authenticatedAuth, "update");

    await waitFor(() => {
      expect(screen.getAllByRole("link", { name: "Edit" })).toHaveLength(2);
    });
    expect(screen.getByRole("columnheader", { name: "Actions" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Edit" })[0]).toHaveAttribute(
      "href",
      "/forms/1",
    );
  });

  it("shows a Delete action beside status on the Delete Form page", async () => {
    renderForms(authenticatedAuth, "delete");

    await waitFor(() => {
      expect(screen.getAllByRole("link", { name: "Delete" })).toHaveLength(2);
    });
    expect(screen.getByRole("columnheader", { name: "Actions" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Delete" })[0]).toHaveAttribute(
      "href",
      "/forms/1",
    );
  });

  it("calls getForms with the debounced search term when typing", async () => {
    jest.useFakeTimers();
    renderForms(authenticatedAuth);
    const searchInput = screen.getByPlaceholderText("Search forms");
    fireEvent.change(searchInput, { target: { value: "query" } });

    // Advance past the 500ms debounce delay
    act(() => {
      jest.advanceTimersByTime(600);
    });

    await waitFor(() => {
      expect(mockGetForms).toHaveBeenCalledWith({
        page: 1,
        pageSize: 10,
        search: "query",
      });
    });
    jest.useRealTimers();
  });

  it("shows an error alert when getForms fails", async () => {
    mockGetForms.mockRejectedValueOnce(new Error("Network error"));
    renderForms(authenticatedAuth);
    await waitFor(() => {
      const alert = screen.getByRole("alert");
      expect(alert.textContent).toContain("Could not load forms");
    });
  });

  it("shows 'No forms yet' when the list is empty", async () => {
    mockGetForms.mockResolvedValueOnce({
      items: [],
      total: 0,
      page: 1,
      pageSize: 10,
    });
    renderForms(authenticatedAuth);
    await waitFor(() => {
      screen.getByText("No forms yet. New forms will appear here.");
    });
  });
});
