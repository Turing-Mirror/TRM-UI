// @vitest-environment happy-dom
import { act, useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { mount, type Mounted } from "../test/dom";
import { CodeInput } from "./CodeInput";

let view: Mounted;
afterEach(() => view?.unmount());

function setup(initial = "", invalid = false) {
  const completed = vi.fn();
  function Host() {
    const [value, setValue] = useState(initial);
    return <CodeInput value={value} onChange={setValue} onComplete={completed} ariaLabel="Code" invalid={invalid} />;
  }
  view = mount(<Host />);
  const input = view.container.querySelector("input")!;
  const cells = () => Array.from(view.container.querySelectorAll(".trm-code-cell")).map((cell) => cell.textContent);
  return { input, cells, completed };
}

function inputText(input: HTMLInputElement, value: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    input.dispatchEvent(new InputEvent("input", { bubbles: true }));
  });
}

it("shows one character per cell and keeps only digits", () => {
  const { input, cells } = setup();
  inputText(input, "1a2");
  expect(cells()).toEqual(["1", "2", "", "", "", ""]);
});

it("accepts a pasted code with spaces and completes once", () => {
  const { input, cells, completed } = setup();
  inputText(input, "123 456 789");
  expect(cells()).toEqual(["1", "2", "3", "4", "5", "6"]);
  expect(completed).toHaveBeenCalledTimes(1);
  expect(completed).toHaveBeenCalledWith("123456");
  inputText(input, "123456");
  expect(completed).toHaveBeenCalledTimes(1);
});

it("completes again after the code is edited", () => {
  const { input, completed } = setup();
  inputText(input, "123456");
  inputText(input, "12345");
  inputText(input, "123457");
  expect(completed).toHaveBeenCalledTimes(2);
  expect(completed).toHaveBeenLastCalledWith("123457");
});

it("offers one-time-code autofill and a numeric keyboard", () => {
  const { input } = setup();
  expect(input.getAttribute("autocomplete")).toBe("one-time-code");
  expect(input.getAttribute("inputmode")).toBe("numeric");
  expect(input.getAttribute("aria-label")).toBe("Code");
});

it("marks the group invalid", () => {
  setup("", true);
  expect(view.container.querySelector(".trm-code")!.hasAttribute("data-invalid")).toBe(true);
  expect(view.container.querySelector("input")!.getAttribute("aria-invalid")).toBe("true");
});
