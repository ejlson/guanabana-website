import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "@/app/page";

describe("Home page", () => {
  it("renders the hero inside the skip-link target", () => {
    render(<HomePage />);
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main");
    expect(within(main).getByRole("heading", { level: 1, name: "Island comfort food" })).toBeInTheDocument();
  });

  it("has exactly one main landmark and one h1", () => {
    render(<HomePage />);
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  });
});
