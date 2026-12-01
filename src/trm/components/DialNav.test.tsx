// @vitest-environment happy-dom
import { act, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount, type Mounted } from "../test/dom";
import { DialNav, type DialItem } from "./DialNav";

type Id = "a" | "b" | "c" | "d" | "e";
const ITEMS: DialItem<Id>[] = (["a", "b", "c", "d", "e"] as const).map((id) => ({ id, label: id }));

describe("DialNav", () => {
  let mounted: Mounted | undefined;
  let now: number;
  let nextFrame: number;
  let frames: Map<number, FrameRequestCallback>;
  let vibrate: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    now = 0;
    nextFrame = 0;
    frames = new Map();
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      const id = ++nextFrame;
      frames.set(id, callback);
      return id;
    });
    vi.stubGlobal("cancelAnimationFrame", (id: number) => frames.delete(id));
    // 每项宽 100，依次排开；可视区宽 300，正中在 150。
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (this: HTMLElement) {
      return this.tagName === "BUTTON" ? Array.from(this.parentElement!.children).indexOf(this) * 100 : 0;
    });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
    vibrate = vi.fn(() => true);
    Object.defineProperty(navigator, "vibrate", { value: vibrate, configurable: true });
  });

  afterEach(() => {
    mounted?.unmount();
    mounted = undefined;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(navigator, "vibrate");
  });

  function setup(initial: Id = "b", items = ITEMS) {
    const changed = vi.fn();
    const previewed = vi.fn();
    function Example() {
      const [value, setValue] = useState<Id>(initial);
      return <DialNav items={items} value={value} label="页面" onPreview={previewed} onChange={(id) => { changed(id); setValue(id); }} />;
    }
    mounted = mount(<Example />);
    const view = mounted.container.querySelector<HTMLElement>(".dial-view")!;
    view.setPointerCapture = vi.fn();
    const track = mounted.container.querySelector<HTMLElement>(".dial-track")!;
    const thumb = mounted.container.querySelector<HTMLElement>(".dial-thumb")!;
    const buttons = Array.from(mounted.container.querySelectorAll<HTMLButtonElement>(".dial-item"));
    return { view, track, thumb, buttons, changed, previewed };
  }

  function pointer(target: EventTarget, type: string, x: number, step = 16) {
    now += step;
    const event = new PointerEvent(type, { bubbles: true, pointerId: 7, pointerType: "touch", isPrimary: true, button: 0, clientX: x });
    Object.defineProperty(event, "timeStamp", { value: now });
    act(() => target.dispatchEvent(event));
  }

  function finishFrames(limit = 400) {
    for (let i = 0; i < limit && frames.size; i++) {
      act(() => {
        now += 16;
        const callbacks = [...frames.values()];
        frames.clear();
        callbacks.forEach((callback) => callback(now));
      });
    }
  }

  it("选中项在正中，滑块与选中项同宽", () => {
    const { track, thumb, buttons } = setup("b");
    expect(track.style.transform).toBe("translateX(0px)");
    expect(thumb.style.width).toBe("100px");
    expect(buttons[1].getAttribute("aria-selected")).toBe("true");
    expect(buttons[1].style.opacity).toBe("1.0000");
    expect(Number(buttons[0].style.opacity)).toBeLessThan(1);
  });

  it("慢慢拖过一项，松手后停到那一项并切换页面", () => {
    const { view, track, changed, previewed } = setup("b");
    pointer(view, "pointerdown", 200);
    pointer(view, "pointermove", 160);
    pointer(view, "pointermove", 120);
    pointer(view, "pointermove", 95);
    expect(previewed).toHaveBeenLastCalledWith("c");
    expect(vibrate).toHaveBeenCalledWith(8);
    expect(changed).not.toHaveBeenCalled();
    pointer(view, "pointerup", 95, 200);
    expect(changed).toHaveBeenCalledExactlyOnceWith("c");
    finishFrames();
    expect(track.style.transform).toBe("translateX(-100px)");
    expect(frames.size).toBe(0);
  });

  it("快速甩动按速度多转几项", () => {
    const { view, changed } = setup("b");
    pointer(view, "pointerdown", 200);
    pointer(view, "pointermove", 180);
    pointer(view, "pointermove", 150);
    pointer(view, "pointermove", 120);
    pointer(view, "pointermove", 90);
    pointer(view, "pointerup", 90);
    expect(changed).toHaveBeenCalledExactlyOnceWith("e");
  });

  it("拖出两端有阻力，松手弹回最后一项", () => {
    const { view, track, changed } = setup("e");
    pointer(view, "pointerdown", 100);
    pointer(view, "pointermove", 90);
    pointer(view, "pointermove", -10);
    finishFrames(1);
    expect(track.style.transform).toBe(`translate3d(${-300 - 100 * 0.32}px, 0, 0)`);
    pointer(view, "pointerup", 0, 200);
    expect(changed).not.toHaveBeenCalled();
    finishFrames();
    expect(track.style.transform).toBe("translateX(-300px)");
  });

  it("点两侧的页签直接转过去；拖动后的点击不算", () => {
    const { view, buttons, changed } = setup("b");
    act(() => buttons[2].click());
    expect(changed).toHaveBeenLastCalledWith("c");
    finishFrames();
    changed.mockClear();
    pointer(view, "pointerdown", 200);
    pointer(view, "pointermove", 230);
    pointer(view, "pointerup", 230, 200);
    act(() => buttons[3].dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 })));
    expect(changed).not.toHaveBeenCalledWith("d");
  });

  it("跳过不可用的项", () => {
    const items = ITEMS.map((it) => (it.id === "c" ? { ...it, disabled: true } : it));
    const { view, buttons, changed } = setup("b", items);
    pointer(view, "pointerdown", 200);
    pointer(view, "pointermove", 100);
    pointer(view, "pointerup", 100, 200);
    expect(changed).not.toHaveBeenCalledWith("c");
    changed.mockClear();
    finishFrames();
    act(() => buttons.find((b) => b.getAttribute("aria-selected") === "true")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true })));
    expect(changed).toHaveBeenLastCalledWith("a");
  });

  it("方向键逐项切换", () => {
    const { buttons, changed } = setup("b");
    act(() => buttons[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })));
    expect(changed).toHaveBeenLastCalledWith("c");
  });

  it("不能振动时让滑块缩一下作为刻度", () => {
    vibrate.mockReturnValue(false);
    const animate = vi.fn();
    HTMLElement.prototype.animate = animate as unknown as HTMLElement["animate"];
    const { view } = setup("b");
    pointer(view, "pointerdown", 200);
    pointer(view, "pointermove", 190);
    pointer(view, "pointermove", 90);
    expect(animate).toHaveBeenCalledOnce();
    Reflect.deleteProperty(HTMLElement.prototype, "animate");
  });

  it("开始拖动时不跳：跨过点按阈值那一帧不产生位移", () => {
    const { view, track } = setup("b");
    pointer(view, "pointerdown", 200);
    pointer(view, "pointermove", 180);
    finishFrames(1);
    expect(track.style.transform).toBe("translate3d(0px, 0, 0)");
  });
});
