// @vitest-environment happy-dom
import { act, useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { I18nScope } from "../i18n";
import { mount, pressKey, type Mounted } from "../test/dom";
import { ImageCropDialog } from "./ImageCropDialog";

let view: Mounted | undefined;
afterEach(() => {
  view?.unmount();
  view = undefined;
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function button(label: string) {
  return [...document.querySelectorAll("button")].find((el) => el.textContent === label)!;
}

function fakeJpegDataUrl(bytes: number) {
  const fullTriples = Math.floor(bytes / 3);
  const rem = bytes % 3;
  const tail = rem === 1 ? "AA==" : rem === 2 ? "AAA=" : "";
  return `data:image/jpeg;base64,${"AAAA".repeat(fullTriples)}${tail}`;
}

function stubLoadedImage(width = 800, height = 600) {
  const image = document.createElement("img");
  Object.defineProperties(image, {
    naturalWidth: { value: width },
    naturalHeight: { value: height },
    src: {
      get: () => "data:image/png;base64,AAAA",
      set: () => void Promise.resolve().then(() => image.dispatchEvent(new Event("load"))),
    },
  });
  vi.stubGlobal("Image", vi.fn(function () { return image; }));
  const context = { clearRect: vi.fn(), fillRect: vi.fn(), save: vi.fn(), translate: vi.fn(), scale: vi.fn(), drawImage: vi.fn(), restore: vi.fn() };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(context as unknown as CanvasRenderingContext2D);
  return image;
}

it("limits canvas preview size and only encodes the full JPEG on save", async () => {
  vi.useFakeTimers();
  const image = stubLoadedImage();
  const encode = vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockImplementation(function (this: HTMLCanvasElement) {
    expect([this.width, this.height]).toEqual([512, 512]);
    return "data:image/jpeg;base64,AAAA";
  });
  const save = vi.fn(async () => {});
  view = mount(<I18nScope value={{ locale: "en-US", setLocale: () => {}, ready: true }}>
    <ImageCropDialog name="Example" pickImage={async () => image.src} onSave={save} onClose={() => {}} />
  </I18nScope>);
  await act(async () => { button("Choose an image…").click(); });
  await act(async () => { await vi.advanceTimersByTimeAsync(100); });
  expect(document.querySelector('[role="dialog"]')?.textContent).toContain("683×512");
  act(() => { button("1:1").click(); });
  await act(async () => { await vi.advanceTimersByTimeAsync(100); });
  const preview = document.querySelector<HTMLCanvasElement>("canvas.object-contain")!;
  expect([preview.width, preview.height]).toEqual([480, 480]);
  expect(encode).not.toHaveBeenCalled();

  await act(async () => { button("Save cover").click(); });
  expect(encode).toHaveBeenCalledExactlyOnceWith("image/jpeg", 0.85);
  expect(save).toHaveBeenCalledExactlyOnceWith("data:image/jpeg;base64,AAAA");
});

it("steps down JPEG quality until the decoded payload fits within maxBytes", async () => {
  vi.useFakeTimers();
  const image = stubLoadedImage();
  const payloadByQuality = new Map<number, string>([
    [0.85, fakeJpegDataUrl(15)],
    [0.78, fakeJpegDataUrl(11)],
    [0.7, fakeJpegDataUrl(10)],
  ]);
  const encode = vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockImplementation((_type, quality) => {
    return payloadByQuality.get(Number(quality)) ?? fakeJpegDataUrl(10);
  });
  const save = vi.fn(async () => {});
  view = mount(<I18nScope value={{ locale: "en-US", setLocale: () => {}, ready: true }}>
    <ImageCropDialog name="Example" maxBytes={10} pickImage={async () => image.src} onSave={save} onClose={() => {}} />
  </I18nScope>);
  await act(async () => { button("Choose an image…").click(); });
  await act(async () => { await vi.advanceTimersByTimeAsync(100); });

  await act(async () => { button("Save cover").click(); });
  expect(encode.mock.calls).toEqual([
    ["image/jpeg", 0.85],
    ["image/jpeg", 0.78],
    ["image/jpeg", 0.7],
  ]);
  expect(save).toHaveBeenCalledExactlyOnceWith(payloadByQuality.get(0.7));
  expect(document.querySelector('[role="alert"]')).toBeNull();
});

it("shows the bad-image error and skips saving when every quality step exceeds maxBytes", async () => {
  vi.useFakeTimers();
  const image = stubLoadedImage();
  const encode = vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(fakeJpegDataUrl(11));
  const save = vi.fn(async () => {});
  view = mount(<I18nScope value={{ locale: "en-US", setLocale: () => {}, ready: true }}>
    <ImageCropDialog name="Example" maxBytes={10} pickImage={async () => image.src} onSave={save} onClose={() => {}} />
  </I18nScope>);
  await act(async () => { button("Choose an image…").click(); });
  await act(async () => { await vi.advanceTimersByTimeAsync(100); });

  await act(async () => { button("Save cover").click(); });
  expect(encode.mock.calls).toEqual([
    ["image/jpeg", 0.85],
    ["image/jpeg", 0.78],
    ["image/jpeg", 0.7],
    ["image/jpeg", 0.6],
    ["image/jpeg", 0.5],
  ]);
  expect(save).not.toHaveBeenCalled();
  expect(document.querySelector('[role="alert"]')?.textContent).toContain("Invalid image data. Save failed");
});

it("keeps keyboard focus in the dialog and restores it after canceling", async () => {
  vi.useFakeTimers();
  function Example() {
    const [open, setOpen] = useState(false);
    return <I18nScope value={{ locale: "en-US", setLocale: () => {}, ready: true }}>
      <button onClick={() => setOpen(true)}>Open</button>
      {open && <ImageCropDialog name="Example" pickImage={async () => null} onClose={() => setOpen(false)} onSave={async () => {}} />}
    </I18nScope>;
  }
  view = mount(<Example />);
  const trigger = button("Open");
  trigger.focus();
  act(() => { trigger.click(); });
  await act(async () => { await vi.advanceTimersByTimeAsync(1); });
  expect(document.activeElement).toBe(button("Cancel"));
  const choose = button("Choose an image…");
  choose.focus();
  pressKey(choose, "Tab");
  expect(document.activeElement).toBe(button("Cancel"));
  pressKey(document.activeElement!, "Escape");
  expect(document.querySelector('[role="dialog"]')).toBeNull();
  expect(document.activeElement).toBe(trigger);
});
