// @vitest-environment happy-dom
import { act } from "react";
import { expect, it, vi } from "vitest";
import { I18nScope } from "../i18n";
import { mount } from "../test/dom";
import { DownloadList, type DownloadListItem } from "./DownloadList";

const items: DownloadListItem[] = [
  { id: "a", title: "Model A", status: "run", percent: 40, message: "Downloading a.pth" },
  { id: "b", title: "Model B", status: "run", percent: 10 },
  { id: "c", title: "Model C", status: "error", message: "Network error" },
];

it("lists every job with its own cancel or remove action", () => {
  const cancel = vi.fn();
  const dismiss = vi.fn();
  const view = mount(
    <I18nScope value={{ locale: "en-US", setLocale: () => {}, ready: true }}>
      <DownloadList open items={items} minimized={false} onMinimizedChange={() => {}}
        onCancel={cancel} onDismiss={dismiss} contained={false} />
    </I18nScope>,
  );
  try {
    const text = document.body.textContent || "";
    expect(text).toContain("Model A");
    expect(text).toContain("Model B");
    expect(text).toContain("Network error");
    const buttons = [...document.body.querySelectorAll("button")];
    const cancels = buttons.filter((b) => b.textContent === "Cancel");
    expect(cancels).toHaveLength(2);
    act(() => { cancels[1].click(); });
    expect(cancel).toHaveBeenCalledWith("b");
    act(() => { buttons.find((b) => b.textContent === "Remove")!.click(); });
    expect(dismiss).toHaveBeenCalledWith("c");
  } finally {
    view.unmount();
  }
});
