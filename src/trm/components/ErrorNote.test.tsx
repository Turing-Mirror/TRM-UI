// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { act, useState } from "react";
import { mount, pressKey, type Mounted } from "../test/dom";
import { ErrorDialog, ErrorNote } from "./ErrorNote";
import { FLOW_MS } from "./motion";
import { OUT_MS } from "./overlay";

let view: Mounted;
afterEach(() => {
  view?.unmount();
  vi.useRealTimers();
});

it("keeps the raw text layout when nothing was diagnosed", () => {
  view = mount(<ErrorNote text={"first line\nsecond line"} />);
  expect(document.body.textContent).toContain("first line");
  expect(document.body.textContent).not.toContain("second line");
  expect(document.querySelector("ol")).toBeNull();
});

it("renders title, cause, numbered steps and the first action as primary", () => {
  view = mount(
    <ErrorNote
      content={{ title: "Training stopped.", cause: "Out of graphics memory.", steps: ["Lower the batch size.", "Close other apps."], detail: "raw" }}
      actions={[{ label: "Fix", run: () => undefined }, { label: "Help", run: () => undefined }]}
    />,
  );
  const text = document.body.textContent ?? "";
  expect(text).toContain("Training stopped.");
  expect(text).toContain("Out of graphics memory.");
  expect(document.querySelectorAll("ol li")).toHaveLength(2);
  expect(text).not.toContain("raw");
  const buttons = Array.from(document.querySelectorAll("button"));
  expect(buttons[0].textContent).toBe("Fix");
  expect(buttons[0].className).not.toBe(buttons[1].className);
});

it("explains in place when an action fails", async () => {
  view = mount(<ErrorNote content={{ title: "Failed." }} actions={[{ label: "Fix", run: () => Promise.reject(new Error("x")) }]} />);
  await act(async () => {
    document.querySelector("button")!.click();
    await Promise.resolve();
  });
  expect(document.querySelectorAll("p").length).toBeGreaterThan(1);
});

it("keeps detail mounted until the collapse transition ends when closing", () => {
  vi.useFakeTimers();
  view = mount(<ErrorNote content={{ title: "Failed.", detail: "HTTP 503" }} />);
  const toggle = document.querySelector("button")!;
  act(() => toggle.click());
  expect(document.body.textContent).toContain("HTTP 503");

  act(() => toggle.click());
  expect(document.body.textContent).toContain("HTTP 503");

  act(() => vi.advanceTimersByTime(FLOW_MS));
  expect(document.body.textContent).not.toContain("HTTP 503");
});

it("ErrorDialog avoids duplicating the heading and preserves content during exit", () => {
  vi.useFakeTimers();
  function Harness() {
    const [open, setOpen] = useState(true);
    return (
      <ErrorDialog
        open={open}
        onClose={() => setOpen(false)}
        content={open ? { title: "Training stopped.", cause: "Out of graphics memory.", detail: "CUDA OOM" } : null}
      />
    );
  }
  view = mount(<Harness />);
  const dialog = document.querySelector('[role="dialog"]')!;
  expect(dialog.querySelector("h2")?.textContent).toBe("Training stopped.");
  // Title is shown once in the dialog heading and not repeated in ErrorNote.
  expect(dialog.textContent?.match(/Training stopped\./g)).toHaveLength(1);
  expect(dialog.textContent).toContain("Out of graphics memory.");

  pressKey(document.body, "Escape");
  // Stays visible with the last content while Modal runs its exit transition.
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain("Out of graphics memory.");

  act(() => vi.advanceTimersByTime(OUT_MS));
  expect(document.querySelector('[role="dialog"]')).toBeNull();
});
