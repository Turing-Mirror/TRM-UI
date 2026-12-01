// @vitest-environment happy-dom
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mount, type Mounted } from "../test/dom";
import { useKeyboardOpen, useViewport } from "./viewport";

describe("viewport", () => {
  let mounted: Mounted | undefined;
  afterEach(() => {
    mounted?.unmount();
    mounted = undefined;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("按 768 与 1024 分出三档宽度", () => {
    let width = 390;
    vi.stubGlobal("matchMedia", (q: string) => {
      const min = Number(/min-width: (\d+)px/.exec(q)?.[1] ?? NaN);
      return { matches: Number.isNaN(min) ? q.includes("coarse") : width >= min, addEventListener() {}, removeEventListener() {} };
    });
    const seen: string[] = [];
    function Probe() {
      const v = useViewport();
      seen.push(`${v.size}:${v.coarse}`);
      return null;
    }
    mounted = mount(<Probe />);
    expect(seen[seen.length - 1]).toBe("narrow:true");
    mounted.unmount();
    width = 800;
    mounted = mount(<Probe />);
    expect(seen[seen.length - 1]).toBe("medium:true");
    mounted.unmount();
    width = 1280;
    mounted = mount(<Probe />);
    expect(seen[seen.length - 1]).toBe("wide:true");
  });

  it("可视区明显变矮时判定软键盘弹起，窗口一起变矮也能认出", () => {
    const listeners: (() => void)[] = [];
    const vv = { height: 800, addEventListener: (_: string, f: () => void) => listeners.push(f), removeEventListener() {} };
    vi.stubGlobal("visualViewport", vv);
    vi.spyOn(window, "innerHeight", "get").mockImplementation(() => vv.height);
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(390);
    const seen: boolean[] = [];
    function Probe() {
      seen.push(useKeyboardOpen());
      return null;
    }
    mounted = mount(<Probe />);
    expect(seen[seen.length - 1]).toBe(false);
    vv.height = 420;
    act(() => listeners.forEach((f) => f()));
    expect(seen[seen.length - 1]).toBe(true);
    vv.height = 800;
    act(() => listeners.forEach((f) => f()));
    expect(seen[seen.length - 1]).toBe(false);
  });
});
