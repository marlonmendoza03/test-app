import * as yup from "yup";
import {
  createFormSchema,
  updateFormSchema,
  FORM_STATUSES,
  isFinalStatus,
} from "../../src/common/formSchemas";
import type { UpdateFormValues } from "../../src/common/formSchemas";

describe("FORM_STATUSES", () => {
  it("contains Pending, Approved, and Rejected", () => {
    expect(FORM_STATUSES).toEqual(["Pending", "Approved", "Rejected"]);
  });
});

describe("updateFormSchema", () => {
  it("validates a valid form", async () => {
    const valid = { formName: "My Form", status: "Pending" };
    await expect(updateFormSchema.validate(valid)).resolves.toEqual(valid);
  });

  describe("createFormSchema", () => {
    it("trims a valid name", async () => {
      await expect(
        createFormSchema.validate({ formName: "  New form  " }),
      ).resolves.toEqual({ formName: "New form" });
    });

    it("rejects empty and overlong names", async () => {
      await expect(createFormSchema.validate({ formName: "  " })).rejects.toBeInstanceOf(
        yup.ValidationError,
      );
      await expect(
        createFormSchema.validate({ formName: "x".repeat(101) }),
      ).rejects.toBeInstanceOf(yup.ValidationError);
    });
  });

  it("requires formName", async () => {
    await expect(
      updateFormSchema.validate({ formName: "", status: "Pending" }),
    ).rejects.toBeInstanceOf(yup.ValidationError);
  });

  it("rejects formName longer than 100 chars", async () => {
    const longName = "a".repeat(101);
    await expect(
      updateFormSchema.validate({ formName: longName, status: "Pending" }),
    ).rejects.toBeInstanceOf(yup.ValidationError);
  });

  it("requires status", async () => {
    await expect(
      updateFormSchema.validate({ formName: "My Form", status: "" }),
    ).rejects.toBeInstanceOf(yup.ValidationError);
  });

  it("rejects invalid status values", async () => {
    await expect(
      updateFormSchema.validate({ formName: "My Form", status: "Archived" }),
    ).rejects.toBeInstanceOf(yup.ValidationError);
  });

  it("trims whitespace from formName", async () => {
    const result = await updateFormSchema.validate({
      formName: "  My Form  ",
      status: "Pending",
    });
    expect(result.formName).toBe("My Form");
  });

  it("infers the correct UpdateFormValues type", () => {
    const values: UpdateFormValues = { formName: "Test", status: "Rejected" };
    expect(values.formName).toBe("Test");
    expect(values.status).toBe("Rejected");
  });
});

describe("isFinalStatus", () => {
  it("returns true for Approved", () => {
    expect(isFinalStatus("Approved")).toBe(true);
  });

  it("returns true for Rejected", () => {
    expect(isFinalStatus("Rejected")).toBe(true);
  });

  it("returns false for Pending", () => {
    expect(isFinalStatus("Pending")).toBe(false);
  });

  it("returns false for null", () => {
    expect(isFinalStatus(null)).toBe(false);
  });

  it("returns false for undefined", () => {
    expect(isFinalStatus(undefined)).toBe(false);
  });

  it("is case-insensitive", () => {
    expect(isFinalStatus("approved")).toBe(true);
    expect(isFinalStatus("rejected")).toBe(true);
    expect(isFinalStatus("pending")).toBe(false);
  });
});
