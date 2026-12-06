// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, expect, it } from "vitest";
import { mount, type Mounted } from "../test/dom";
import { Avatar } from "./Avatar";

let view: Mounted;
afterEach(() => view?.unmount());

it("shows the image and falls back to the first letter when it fails to load", () => {
  view = mount(<Avatar name="alice" src="https://example.test/a.png" size={20} />);
  const img = view.container.querySelector("img")!;
  expect(img.getAttribute("src")).toBe("https://example.test/a.png");
  act(() => {
    img.dispatchEvent(new Event("error"));
  });
  expect(view.container.querySelector("img")).toBeNull();
  expect(view.container.textContent).toBe("A");
});

it("shows the first letter without an image", () => {
  view = mount(<Avatar name="图灵" />);
  expect(view.container.textContent).toBe("图");
});
