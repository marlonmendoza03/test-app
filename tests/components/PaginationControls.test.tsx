import { render, screen, fireEvent } from "@testing-library/react";
import PaginationControls from "../../src/components/PaginationControls";

describe("PaginationControls", () => {
  it("renders page numbers in the TablePagination toolbar", () => {
    const onPageChange = jest.fn();
    const onPageSizeChange = jest.fn();
    render(
      <PaginationControls
        page={1}
        pageSize={10}
        total={100}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />,
    );

    screen.getByRole("navigation", { name: /pagination/i });
    expect(screen.getAllByRole("navigation")).toHaveLength(1);
    screen.getByRole("button", { name: "page 1" });
    expect(screen.getByLabelText(/rows per page/i).getAttribute("aria-disabled")).not.toBe("true");
  });

  it("calls onPageChange with 1-based page when TablePagination page changes", () => {
    const onPageChange = jest.fn();
    render(
      <PaginationControls
        page={1}
        pageSize={10}
        total={100}
        onPageChange={onPageChange}
        onPageSizeChange={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Go to page 2" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("allows moving to the next page when a smaller page size leaves more rows", () => {
    const onPageChange = jest.fn();
    render(
      <PaginationControls
        page={1}
        pageSize={5}
        total={9}
        onPageChange={onPageChange}
        onPageSizeChange={jest.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Go to page 2" }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("calls onPageSizeChange when rows per page changes", () => {
    const onPageSizeChange = jest.fn();
    render(
      <PaginationControls
        page={1}
        pageSize={10}
        total={100}
        onPageChange={jest.fn()}
        onPageSizeChange={onPageSizeChange}
      />,
    );

    const rowsPerPageSelect = screen.getByLabelText(/rows per page/i);
    const nativeSelect = rowsPerPageSelect.parentElement?.querySelector("select") || rowsPerPageSelect.querySelector("select");
    if (nativeSelect) {
      fireEvent.change(nativeSelect, { target: { value: "25" } });
      expect(onPageSizeChange).toHaveBeenCalledWith(25);
    }
  });

  it("disables page-size options larger than the total row count", () => {
    render(
      <PaginationControls
        page={1}
        pageSize={10}
        total={13}
        onPageChange={jest.fn()}
        onPageSizeChange={jest.fn()}
      />,
    );

    const select = screen.getByRole("combobox", { name: /rows per page/i });
    expect(select.getAttribute("aria-disabled")).not.toBe("true");
    fireEvent.mouseDown(select);

    expect(screen.getByRole("option", { name: "5" }).getAttribute("aria-disabled")).not.toBe("true");
    expect(screen.getByRole("option", { name: "25" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("option", { name: "50" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("option", { name: "10" }).getAttribute("aria-disabled")).not.toBe("true");
  });

  it("keeps the page-size selector enabled when a smaller size fits", () => {
    const onPageChange = jest.fn();
    render(
      <PaginationControls
        page={1}
        pageSize={10}
        total={5} // maxPage = 1
        onPageChange={onPageChange}
        onPageSizeChange={jest.fn()}
      />,
    );

    expect(screen.getByText("1–5 of 5")).toBeTruthy();
    expect(
      screen.getByRole("combobox", { name: /rows per page/i }).getAttribute("aria-disabled"),
    ).not.toBe("true");
  });

  it("shows the zero range when total is 0", () => {
    render(
      <PaginationControls
        page={1}
        pageSize={10}
        total={0}
        onPageChange={jest.fn()}
        onPageSizeChange={jest.fn()}
      />,
    );

    expect(screen.getByText("0–0 of 0")).toBeTruthy();
  });

  it("shows range text", () => {
    render(
      <PaginationControls
        page={2}
        pageSize={10}
        total={100}
        onPageChange={jest.fn()}
        onPageSizeChange={jest.fn()}
      />,
    );

    expect(screen.getByText("11–20 of 100")).toBeTruthy();
  });
});
