import { afterEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { LocaleProvider, useLocale } from "../state/Locale";
import guide from "../data/buildGuide.generated.json";
import BuildGuide from "./BuildGuide";

afterEach(cleanup);

function Language() {
  const { setLocale } = useLocale();
  return <button onClick={() => setLocale("es")}>ES</button>;
}

function mount() {
  return render(
    <LocaleProvider>
      <Language />
      <BuildGuide />
    </LocaleProvider>,
  );
}

describe("build guide data", () => {
  it("covers the 44 steps of the fixed version in both languages", () => {
    expect(guide.steps).toHaveLength(44);
    expect(guide.chapters.at(-1)?.to).toBe(44);
    for (const step of guide.steps) {
      expect(step.en.lines.length).toBe(step.es.lines.length);
      expect(step.en.title).toBeTruthy();
      expect(step.es.title).toBeTruthy();
    }
  });
});

describe("build guide section", () => {
  it("steps forward and back, jumps by stage and follows the arrow keys", () => {
    mount();
    expect(
      screen.getByRole("heading", { level: 3, name: "Assembly guide" }),
    ).toBeTruthy();
    const previous = screen.getByRole("button", { name: "Previous step" });
    expect((previous as HTMLButtonElement).disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "What arrives in the 3 boxes",
      }),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: /The body/ }));
    expect(
      screen.getByRole("heading", { level: 3, name: "The robot's body" }),
    ).toBeTruthy();
    expect(screen.getByText(/STEP 30 \/ 44/)).toBeTruthy();

    const viewer = screen.getByRole("group", { name: "Assembly steps" });
    fireEvent.keyDown(viewer, { key: "ArrowRight" });
    expect(
      screen.getByRole("heading", { level: 3, name: "The floor" }),
    ).toBeTruthy();
    fireEvent.keyDown(viewer, { key: "ArrowLeft" });
    expect(
      screen.getByRole("heading", { level: 3, name: "The robot's body" }),
    ).toBeTruthy();
  });

  it("shows the real-build notes, the code to copy and the Spanish text", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    mount();
    fireEvent.click(screen.getByRole("tab", { name: /First power-up/ }));
    fireEvent.click(screen.getByRole("button", { name: "Next step" }));
    expect(
      screen.getByRole("heading", { level: 3, name: "Raspberry setup (once)" }),
    ).toBeTruthy();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Copy/ }));
    });
    expect(writeText).toHaveBeenCalledWith(
      "dtparam=uart0=on\nusb_max_current_enable=1",
    );
    expect(screen.getByRole("button", { name: /Copied/ })).toBeTruthy();

    fireEvent.click(screen.getByRole("tab", { name: /Power/ }));
    fireEvent.click(
      screen.getByRole("button", {
        name: "Step 19: First test and 6 V adjustment",
      }),
    );
    expect(screen.getByText(/From the real build/)).toBeTruthy();
    expect(screen.getByText(/Reads 0.00\?/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "ES" }));
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "Primera prueba y ajuste a 6 V",
      }),
    ).toBeTruthy();
    expect(screen.getByText(/De la armada real/)).toBeTruthy();
    expect(screen.queryByText(/ILLUSTRATIONS LABELLED IN SPANISH/)).toBeNull();
  });

  it("links to the interactive guide and the bring-up guide", () => {
    mount();
    const interactive = screen.getByRole("link", {
      name: /Open the interactive guide/,
    });
    expect(interactive.getAttribute("href")).toMatch(
      /guides\/armado\/index\.html$/,
    );
    const bringUp = screen.getByRole("link", {
      name: /Full bring-up guide with photos/,
    });
    expect(bringUp.getAttribute("href")).toContain(
      "docs/guides/puesta-en-marcha-electrica/README.md",
    );
    expect(
      screen.getAllByRole("link", {
        name: /Short test|6 V for the servos|5 V for the Raspberry Pi|Two switches/,
      }),
    ).toHaveLength(4);
  });
});
