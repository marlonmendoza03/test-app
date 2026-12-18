import {
  createForm,
  getForms,
  getFormById,
  updateForm,
  deleteForm,
} from "../../src/api/forms";
import { apiFetch } from "../../src/api";

jest.mock("../../src/api", () => ({
  apiFetch: jest.fn(),
}));

const mockApiFetch = apiFetch as jest.MockedFunction<typeof apiFetch>;

describe("api/forms", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("getForms", () => {
    it("fetches a paginated envelope when the API returns one", async () => {
      mockApiFetch.mockResolvedValue({
        items: [{ formId: 1, formName: "Form One", status: "Pending" }],
        total: 1,
        page: 1,
        pageSize: 10,
      });

      const result = await getForms({ page: 1, pageSize: 10 });

      expect(mockApiFetch).toHaveBeenCalledWith("/forms?page=1&pageSize=10");
      expect(result).toEqual({
        items: [{ formId: 1, formName: "Form One", status: "Pending" }],
        total: 1,
        page: 1,
        pageSize: 10,
      });
    });

    it("includes search when provided", async () => {
      mockApiFetch.mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 10 });

      await getForms({ page: 2, pageSize: 25, search: "query" });

      expect(mockApiFetch).toHaveBeenCalledWith(
        "/forms?page=2&pageSize=25&search=query",
      );
    });

    it("propagates endpoint errors without falling back to an unpaged list", async () => {
      const error = new Error("Not found");
      (error as Error & { status?: number }).status = 404;

      mockApiFetch.mockRejectedValueOnce(error);

      await expect(getForms({ page: 1, pageSize: 10 })).rejects.toBe(error);

      expect(mockApiFetch).toHaveBeenCalledTimes(1);
    });
  });

  describe("getFormById", () => {
    it("fetches a single form by ID", async () => {
      mockApiFetch.mockResolvedValue({
        formId: 5,
        formName: "Detail Form",
        status: "Pending",
      });
      const result = await getFormById(5);

      expect(mockApiFetch).toHaveBeenCalledWith("/forms/5");
      expect(result).toEqual({
        formId: 5,
        formName: "Detail Form",
        status: "Pending",
      });
    });
  });

  describe("createForm", () => {
    it("sends a POST request with the form name", async () => {
      mockApiFetch.mockResolvedValue({ formId: 7 });

      await expect(createForm("New Form")).resolves.toEqual({ formId: 7 });
      expect(mockApiFetch).toHaveBeenCalledWith("/forms", {
        method: "POST",
        body: JSON.stringify({ formName: "New Form" }),
      });
    });
  });

  describe("updateForm", () => {
    it("sends a PUT request with the payload", async () => {
      mockApiFetch.mockResolvedValue({
        formId: 5,
        formName: "Updated",
        status: "Approved",
      });

      const result = await updateForm(5, {
        formName: "Updated",
        status: "Approved",
      });

      expect(mockApiFetch).toHaveBeenCalledWith("/forms/5", {
        method: "PUT",
        body: JSON.stringify({ formName: "Updated", status: "Approved" }),
      });
      expect(result.formName).toBe("Updated");
    });
  });

  describe("deleteForm", () => {
    it("sends a DELETE request", async () => {
      mockApiFetch.mockResolvedValue(undefined);

      await deleteForm(5);

      expect(mockApiFetch).toHaveBeenCalledWith("/forms/5", {
        method: "DELETE",
      });
    });
  });
});
