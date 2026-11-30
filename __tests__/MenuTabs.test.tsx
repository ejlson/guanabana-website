import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MenuTabs, type MenuPanel } from "@/components/MenuTabs";

const panels: MenuPanel[] = [
  { id: "food", label: "Food", content: <section id="island-roast">Roast here</section> },
  { id: "drinks", label: "Drinks", content: <section id="rum">Rum here</section> },
  { id: "party", label: "Party", content: <p>Party here</p> },
];

const scrollIntoView = vi.fn();

beforeEach(() => {
  // jsdom has no layout, so no scrollIntoView.
  Element.prototype.scrollIntoView = scrollIntoView;
  scrollIntoView.mockClear();
  history.replaceState(null, "", "/menu");
});

afterEach(() => {
  history.replaceState(null, "", "/");
});

const tab = (name: string) => screen.getByRole("tab", { name });
const panel = (id: string) => document.getElementById(`panel-${id}`)!;
const flushFrame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())));

function expectActive(id: string) {
  for (const p of panels) {
    const on = p.id === id;
    expect(tab(p.label)).toHaveAttribute("aria-selected", String(on));
    expect(tab(p.label)).toHaveAttribute("tabindex", on ? "0" : "-1");
    if (on) expect(panel(p.id)).not.toHaveAttribute("hidden");
    else expect(panel(p.id)).toHaveAttribute("hidden");
  }
}

describe("MenuTabs", () => {
  it("wires tabs to panels with ARIA and opens the first panel", () => {
    render(<MenuTabs label="Menus" panels={panels} />);
    expect(screen.getByRole("tablist", { name: "Menus" })).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    for (const p of panels) {
      expect(tab(p.label)).toHaveAttribute("aria-controls", `panel-${p.id}`);
      expect(panel(p.id)).toHaveAttribute("role", "tabpanel");
      expect(panel(p.id)).toHaveAttribute("aria-labelledby", `tab-${p.id}`);
    }
    expectActive("food");
    expect(screen.getByRole("tabpanel", { name: "Food" })).toHaveTextContent("Roast here");
  });

  it("renders every panel's content in the HTML, hidden or not", () => {
    render(<MenuTabs label="Menus" panels={panels} />);
    expect(panel("drinks")).toHaveTextContent("Rum here");
    expect(panel("party")).toHaveTextContent("Party here");
  });

  it("renders the intro", () => {
    render(<MenuTabs label="Menus" panels={panels} intro={<h1>Menu</h1>} />);
    expect(screen.getByRole("heading", { level: 1, name: "Menu" })).toBeInTheDocument();
  });

  it("switches panel on click and puts the panel in the URL", () => {
    render(<MenuTabs label="Menus" panels={panels} />);
    fireEvent.click(tab("Drinks"));
    expectActive("drinks");
    expect(location.hash).toBe("#drinks");
    fireEvent.click(tab("Party"));
    expectActive("party");
    expect(location.hash).toBe("#party");
  });

  it("moves with the arrow keys, wrapping at both ends, and focuses the new tab", () => {
    render(<MenuTabs label="Menus" panels={panels} />);
    fireEvent.keyDown(tab("Food"), { key: "ArrowRight" });
    expectActive("drinks");
    expect(tab("Drinks")).toHaveFocus();
    fireEvent.keyDown(tab("Drinks"), { key: "ArrowRight" });
    fireEvent.keyDown(tab("Party"), { key: "ArrowRight" });
    expectActive("food");
    expect(tab("Food")).toHaveFocus();
    fireEvent.keyDown(tab("Food"), { key: "ArrowLeft" });
    expectActive("party");
    expect(tab("Party")).toHaveFocus();
  });

  it("jumps to the first and last tab with Home and End", () => {
    render(<MenuTabs label="Menus" panels={panels} />);
    fireEvent.keyDown(tab("Food"), { key: "End" });
    expectActive("party");
    fireEvent.keyDown(tab("Party"), { key: "Home" });
    expectActive("food");
    expect(tab("Food")).toHaveFocus();
  });

  it("ignores other keys and does not swallow them", () => {
    render(<MenuTabs label="Menus" panels={panels} />);
    const notPrevented = fireEvent.keyDown(tab("Food"), { key: "Tab" });
    expect(notPrevented).toBe(true);
    expect(fireEvent.keyDown(tab("Food"), { key: "ArrowDown" })).toBe(true);
    expectActive("food");
  });

  it("opens the panel named in the hash on load and scrolls to the tabs", async () => {
    history.replaceState(null, "", "/menu#drinks");
    render(<MenuTabs label="Menus" panels={panels} />);
    expectActive("drinks");
    await flushFrame();
    expect(scrollIntoView).toHaveBeenCalled();
  });

  it("opens the panel that contains the element named in the hash, and scrolls to it", async () => {
    history.replaceState(null, "", "/menu#rum");
    render(<MenuTabs label="Menus" panels={panels} />);
    expectActive("drinks");
    await flushFrame();
    expect(scrollIntoView.mock.contexts).toContain(document.getElementById("rum"));
  });

  it("follows later hash changes, e.g. an in-page link", () => {
    render(<MenuTabs label="Menus" panels={panels} />);
    act(() => {
      history.replaceState(null, "", "/menu#party");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expectActive("party");
    act(() => {
      history.replaceState(null, "", "/menu#island-roast");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expectActive("food");
  });

  it("leaves the panel alone for an empty or unknown hash", () => {
    history.replaceState(null, "", "/menu#nothing-here");
    render(<MenuTabs label="Menus" panels={panels} />);
    expectActive("food");
    fireEvent.click(tab("Drinks"));
    act(() => {
      history.replaceState(null, "", "/menu#");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expectActive("drinks");
  });

  it("copes with hashes that need escaping or decoding", () => {
    const odd: MenuPanel[] = [
      { id: "a", label: "A", content: null },
      { id: "b", label: "B", content: <span id='x"y z'>odd</span> },
    ];
    history.replaceState(null, "", `/menu#${encodeURIComponent('x"y z')}`);
    render(<MenuTabs label="Menus" panels={odd} />);
    expect(screen.getByRole("tab", { name: "B" })).toHaveAttribute("aria-selected", "true");
  });

  it("ignores a malformed hash instead of crashing the page", () => {
    history.replaceState(null, "", "/menu#100%");
    expect(() => render(<MenuTabs label="Menus" panels={panels} />)).not.toThrow();
    expectActive("food");
  });

  it("scrolls to an anchor in another panel once that panel is shown", () => {
    render(<MenuTabs label="Menus" panels={panels} />);
    scrollIntoView.mockImplementation(function (this: Element) {
      // The panel must already be visible when we scroll.
      expect(this.closest("[role=tabpanel]")).not.toHaveAttribute("hidden");
    });
    act(() => {
      history.replaceState(null, "", "/menu#rum");
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });
    expect(scrollIntoView).toHaveBeenCalled();
    scrollIntoView.mockReset();
  });

  it("stops listening for hash changes when unmounted", () => {
    const remove = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<MenuTabs label="Menus" panels={panels} />);
    unmount();
    expect(remove).toHaveBeenCalledWith("hashchange", expect.any(Function));
    remove.mockRestore();
  });
});
