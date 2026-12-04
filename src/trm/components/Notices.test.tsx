// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { act } from "react";
import { mount, type Mounted } from "../test/dom";
import { NOTICE_OUT_MS, NoticeProvider, Notices, useNotify } from "./Notices";
import { OUT_MS } from "./overlay";

let view: Mounted;
afterEach(() => {
  view?.unmount();
  vi.useRealTimers();
});

it("opens ErrorDialog when clicking a persistent error notice and keeps it open after the notice leaves", () => {
  vi.useFakeTimers();
  const retry = vi.fn();
  let api!: ReturnType<typeof useNotify>;
  function Harness() {
    api = useNotify();
    return <Notices />;
  }
  view = mount(
    <NoticeProvider>
      <Harness />
    </NoticeProvider>,
  );

  act(() => {
    api.error({
      content: {
        title: "Community list failed to load.",
        cause: "The community service is temporarily unavailable.",
        steps: ["Try refreshing again later."],
        detail: "HTTP 503 Service Unavailable",
      },
      actions: [{ label: "Retry", run: retry }],
    });
  });

  const card = document.querySelector<HTMLElement>('[role="button"]')!;
  expect(card.textContent).toContain("Community list failed to load.");
  expect(card.textContent).toContain("The community service is temporarily unavailable.");

  act(() => card.click());
  // Advance past the notice leave timer so the notice list becomes empty.
  act(() => vi.advanceTimersByTime(NOTICE_OUT_MS));

  const dialog = document.querySelector('[role="dialog"]')!;
  expect(dialog).not.toBeNull();
  expect(dialog.querySelector("h2")?.textContent).toBe("Community list failed to load.");
  expect(dialog.textContent).toContain("Try refreshing again later.");

  const buttons = Array.from(dialog.querySelectorAll("button"));
  const retryBtn = buttons.find((b) => b.textContent === "Retry")!;
  act(() => retryBtn.click());
  expect(retry).toHaveBeenCalledOnce();

  act(() => api.closeError());
  act(() => vi.advanceTimersByTime(OUT_MS));
  expect(document.querySelector('[role="dialog"]')).toBeNull();
});

it("supports raw error text with a readable notice title", () => {
  let api!: ReturnType<typeof useNotify>;
  function Harness() {
    api = useNotify();
    return <Notices />;
  }
  view = mount(
    <NoticeProvider>
      <Harness />
    </NoticeProvider>,
  );

  act(() => {
    api.error({
      title: "Failed to save settings.",
      error: "EACCES: permission denied\npath: app_config.json",
    });
  });

  const card = document.querySelector<HTMLElement>('[role="button"]')!;
  expect(card.textContent).toContain("Failed to save settings.");
  act(() => card.click());

  const dialog = document.querySelector('[role="dialog"]')!;
  expect(dialog.querySelector("h2")?.textContent).toBe("Failed to save settings.");
  expect(dialog.textContent).toContain("EACCES: permission denied");
});
