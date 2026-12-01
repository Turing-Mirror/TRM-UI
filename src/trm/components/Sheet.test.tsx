// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount, type Mounted } from "../test/dom";
import { BottomSheet } from "./Sheet";

describe("BottomSheet", () => {
  let mounted: Mounted | undefined;
  let now = 0;

  beforeEach(() => {
    now = 0;
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => window.setTimeout(() => cb(0), 0));
    vi.stubGlobal("cancelAnimationFrame", (id: number) => window.clearTimeout(id));
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(400);
  });
  afterEach(() => {
    mounted?.unmount();
    mounted = undefined;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function setup(locked = false) {
    const onClose = vi.fn();
    mounted = mount(<BottomSheet open label="面板" onClose={onClose} locked={locked}><p>内容</p></BottomSheet>);
    const sheet = document.querySelector<HTMLElement>(".sheet")!;
    const grip = document.querySelector<HTMLElement>(".sheet-grip")!;
    grip.setPointerCapture = vi.fn();
    return { onClose, sheet, grip };
  }

  function pointer(target: EventTarget, type: string, y: number, step = 16) {
    now += step;
    const event = new PointerEvent(type, { bubbles: true, pointerId: 3, isPrimary: true, button: 0, clientY: y });
    Object.defineProperty(event, "timeStamp", { value: now });
    act(() => target.dispatchEvent(event));
  }

  it("升起后显示内容，点遮罩关闭", async () => {
    const { onClose, sheet } = setup();
    await act(async () => { await new Promise((r) => setTimeout(r, 5)); });
    expect(sheet.hasAttribute("data-shown")).toBe(true);
    expect(sheet.textContent).toContain("内容");
    act(() => document.querySelector<HTMLElement>(".sheet-scrim")!.click());
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("拖动跟手，拉得不够远慢慢松手会弹回", () => {
    const { onClose, sheet, grip } = setup();
    pointer(grip, "pointerdown", 100);
    pointer(grip, "pointermove", 110);
    pointer(grip, "pointermove", 150);
    expect(sheet.style.transform).toBe("translate3d(0, 40px, 0)");
    expect(sheet.hasAttribute("data-dragging")).toBe(true);
    pointer(grip, "pointerup", 140, 200);
    expect(onClose).not.toHaveBeenCalled();
    expect(sheet.style.transform).toBe("");
    expect(sheet.hasAttribute("data-dragging")).toBe(false);
  });

  it("拉过四分之一高度松手关闭", () => {
    const { onClose, grip } = setup();
    pointer(grip, "pointerdown", 100);
    pointer(grip, "pointermove", 110);
    pointer(grip, "pointermove", 160);
    pointer(grip, "pointermove", 220);
    pointer(grip, "pointerup", 220, 200);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("往下快速一甩就关闭", () => {
    const { onClose, grip } = setup();
    pointer(grip, "pointerdown", 100);
    pointer(grip, "pointermove", 115);
    pointer(grip, "pointermove", 135);
    pointer(grip, "pointerup", 135);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("往上拉有阻力，抬起高度有上限", () => {
    const { sheet, grip } = setup();
    pointer(grip, "pointerdown", 200);
    pointer(grip, "pointermove", 190);
    pointer(grip, "pointermove", 90);
    const lift = Number(/, (-?[\d.]+)px/.exec(sheet.style.transform)![1]);
    expect(lift).toBeLessThan(0);
    expect(lift).toBeGreaterThan(-20);
    pointer(grip, "pointermove", -2000);
    expect(Number(/, (-?[\d.]+)px/.exec(sheet.style.transform)![1])).toBeGreaterThanOrEqual(-48);
  });

  it("锁定时不能拖动或点遮罩关闭", () => {
    const { onClose, sheet, grip } = setup(true);
    pointer(grip, "pointerdown", 100);
    pointer(grip, "pointermove", 300);
    expect(sheet.style.transform).toBe("");
    act(() => document.querySelector<HTMLElement>(".sheet-scrim")!.click());
    expect(onClose).not.toHaveBeenCalled();
  });
});
