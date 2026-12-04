// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import { act } from "react";
import { t } from "../i18n";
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

it("replaces an existing keyed error notice in place without remounting or moving it", () => {
  const retryOld = vi.fn();
  const retryNew = vi.fn();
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

  let firstId = "";
  act(() => {
    firstId = api.error({
      key: "community-load",
      content: {
        title: "Community list failed to load.",
        cause: "Attempt 1 failed with 503.",
        detail: "HTTP 503 Service Unavailable",
      },
      actions: [{ label: "Retry", run: retryOld }],
    });
    api.notice({
      title: "Download complete.",
      text: "rmvpe.pt is ready.",
    });
  });

  const rowsBefore = Array.from(document.querySelectorAll<HTMLElement>(".notice-row"));
  const cardsBefore = Array.from(document.querySelectorAll<HTMLElement>('[role="button"]'));
  expect(cardsBefore).toHaveLength(2);
  // New notices prepend to the top, so the keyed notice is at index 1.
  expect(cardsBefore[0].textContent).toContain("Download complete.");
  expect(cardsBefore[1].textContent).toContain("Attempt 1 failed with 503.");

  const keyedRowBefore = rowsBefore[1];
  const keyedCardBefore = cardsBefore[1];

  let secondId = "";
  act(() => {
    secondId = api.error({
      key: "community-load",
      content: {
        title: "Community list still unavailable.",
        cause: "Attempt 2 failed with 504.",
        detail: "HTTP 504 Gateway Timeout",
      },
      actions: [{ label: "Retry", run: retryNew }],
    });
  });

  expect(secondId).toBe(firstId);
  const rowsAfter = Array.from(document.querySelectorAll<HTMLElement>(".notice-row"));
  const cardsAfter = Array.from(document.querySelectorAll<HTMLElement>('[role="button"]'));
  expect(cardsAfter).toHaveLength(2);
  // Same position and exact same DOM elements so CSS slide-in animation does not replay.
  expect(rowsAfter[1]).toBe(keyedRowBefore);
  expect(cardsAfter[1]).toBe(keyedCardBefore);
  expect(cardsAfter[0].textContent).toContain("Download complete.");
  expect(cardsAfter[1].textContent).toContain("Community list still unavailable.");
  expect(cardsAfter[1].textContent).toContain("Attempt 2 failed with 504.");

  // Clicking the updated notice opens ErrorDialog with the updated details and action.
  act(() => cardsAfter[1].click());
  const dialog = document.querySelector('[role="dialog"]')!;
  expect(dialog.querySelector("h2")?.textContent).toBe("Community list still unavailable.");
  expect(dialog.textContent).toContain("Attempt 2 failed with 504.");
  const buttons = Array.from(dialog.querySelectorAll("button"));
  const detailBtn = buttons.find((b) => b.textContent === t("ui.errorNote.show"))!;
  act(() => detailBtn.click());
  expect(dialog.textContent).toContain("HTTP 504 Gateway Timeout");
  expect(dialog.textContent).not.toContain("HTTP 503 Service Unavailable");
  const retryBtn = buttons.find((b) => b.textContent === "Retry")!;
  act(() => retryBtn.click());
  expect(retryOld).not.toHaveBeenCalled();
  expect(retryNew).toHaveBeenCalledOnce();
});

it("replaces an existing keyed persistent notice in place via notify.notice", () => {
  const openOld = vi.fn();
  const openNew = vi.fn();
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

  let id1 = "";
  let id2 = "";
  act(() => {
    id1 = api.notice({ key: "sync", title: "Sync paused", text: "Retrying in 5s", onOpen: openOld });
    api.notice({ title: "Other notice", text: "Unrelated" });
  });

  const cardBefore = document.querySelectorAll<HTMLElement>('[role="button"]')[1];
  act(() => {
    id2 = api.notice({ key: "sync", title: "Sync failed", text: "Server offline", onOpen: openNew });
  });

  expect(id2).toBe(id1);
  const cards = document.querySelectorAll<HTMLElement>('[role="button"]');
  expect(cards).toHaveLength(2);
  expect(cards[1]).toBe(cardBefore);
  expect(cards[1].textContent).toContain("Sync failed");
  expect(cards[1].textContent).toContain("Server offline");

  act(() => cards[1].click());
  expect(openOld).not.toHaveBeenCalled();
  expect(openNew).toHaveBeenCalledOnce();
});

it("does not add a duplicate lasting notice when title and text match without a key", () => {
  vi.useFakeTimers();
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

  let id1 = "";
  let id2 = "";
  act(() => {
    id1 = api.error({
      content: {
        title: "Community list failed to load.",
        cause: "The community service is temporarily unavailable.",
        detail: "HTTP 503",
      },
    });
  });

  const cardBefore = document.querySelector<HTMLElement>('[role="button"]')!;

  act(() => {
    id2 = api.error({
      content: {
        title: "Community list failed to load.",
        cause: "The community service is temporarily unavailable.",
        detail: "HTTP 503",
      },
    });
  });

  expect(id2).toBe(id1);
  expect(document.querySelectorAll('[role="button"]')).toHaveLength(1);
  expect(document.querySelector('[role="button"]')).toBe(cardBefore);

  // Also deduplicates notify.notice without text (undefined vs empty string) and allows distinct text.
  let n1 = "";
  let n2 = "";
  let n3 = "";
  act(() => {
    n1 = api.notice({ title: "Upload failed." });
    n2 = api.notice({ title: "Upload failed.", text: "" });
    n3 = api.notice({ title: "Upload failed.", text: "Disk is full." });
  });

  expect(n2).toBe(n1);
  expect(n3).not.toBe(n1);
  expect(document.querySelectorAll('[role="button"]')).toHaveLength(3);

  // Once a matching notice is dismissed (leaving), a new notice with the same title and text can be shown.
  act(() => api.dismiss(n1));
  let n4 = "";
  act(() => {
    n4 = api.notice({ title: "Upload failed." });
  });
  expect(n4).not.toBe(n1);
  act(() => vi.advanceTimersByTime(NOTICE_OUT_MS));
  const titles = Array.from(document.querySelectorAll('[role="button"]')).map((el) => el.textContent ?? "");
  expect(titles.some((txt) => txt.includes("Upload failed."))).toBe(true);
});
