// @vitest-environment happy-dom
import { afterEach, expect, it } from "vitest";
import { act } from "react";
import { mount, type Mounted } from "../test/dom";
import { ErrorNote } from "./ErrorNote";

let view: Mounted;
afterEach(() => view?.unmount());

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
