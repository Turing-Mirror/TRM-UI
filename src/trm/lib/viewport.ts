import { useEffect, useState } from "react";

/**
 * 三档宽度：窄屏（手机）、中屏（平板竖屏、窄窗口）、宽屏（桌面）。
 * 分界与 Tailwind 的 md、lg 一致，样式里直接写 md: 和 lg: 即可对齐。
 */
export const BREAKPOINTS = { medium: 768, wide: 1024 } as const;

export type ViewportSize = "narrow" | "medium" | "wide";
export type Viewport = {
  size: ViewportSize;
  /** 主要输入是手指（触屏手机、平板）。 */
  coarse: boolean;
  /** 能悬停（有鼠标或触控板）。 */
  hover: boolean;
};

const QUERIES = {
  medium: `(min-width: ${BREAKPOINTS.medium}px)`,
  wide: `(min-width: ${BREAKPOINTS.wide}px)`,
  coarse: "(pointer: coarse)",
  hover: "(hover: hover)",
} as const;

function matches(query: string, fallback: boolean) {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia(query).matches : fallback;
}

function read(): Viewport {
  const size: ViewportSize = matches(QUERIES.wide, true) ? "wide" : matches(QUERIES.medium, true) ? "medium" : "narrow";
  return { size, coarse: matches(QUERIES.coarse, false), hover: matches(QUERIES.hover, true) };
}

/** 当前视口的宽度档位与输入方式，随窗口变化更新。 */
export function useViewport(): Viewport {
  const [state, setState] = useState(read);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const lists = Object.values(QUERIES).map((q) => window.matchMedia(q));
    const update = () => setState((prev) => {
      const next = read();
      return prev.size === next.size && prev.coarse === next.coarse && prev.hover === next.hover ? prev : next;
    });
    for (const list of lists) list.addEventListener("change", update);
    update();
    return () => {
      for (const list of lists) list.removeEventListener("change", update);
    };
  }, []);
  return state;
}

/** 可视区低于本方向最大高度的这个比例，算软键盘弹起。 */
const KEYBOARD_RATIO = 0.75;

/**
 * 软键盘是否弹起。安卓上窗口本身也会跟着变矮，所以和本方向上见过的最大高度比，
 * 横竖屏切换时重新记。
 */
export function useKeyboardOpen(enabled = true) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    if (!enabled || !vv) return;
    let tall = 0;
    let wide = 0;
    const check = () => {
      if (window.innerWidth !== wide) {
        wide = window.innerWidth;
        tall = 0;
      }
      tall = Math.max(tall, vv.height, window.innerHeight);
      setOpen(vv.height < tall * KEYBOARD_RATIO);
    };
    vv.addEventListener("resize", check);
    check();
    return () => vv.removeEventListener("resize", check);
  }, [enabled]);
  return enabled && open;
}

export type VisualBox = { top: number; height: number; keyboard: boolean };

/**
 * 可视区的位置与高度。iOS 和部分安卓浏览器弹出软键盘时只缩可视区、不缩布局，
 * 贴底的浮层要按它定位才不会被键盘盖住。
 */
export function useVisualViewport(active = true): VisualBox | null {
  const [box, setBox] = useState<VisualBox | null>(null);
  useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    if (!active || !vv) return;
    let tall = 0;
    let wide = 0;
    const update = () => {
      if (window.innerWidth !== wide) {
        wide = window.innerWidth;
        tall = 0;
      }
      tall = Math.max(tall, vv.height, window.innerHeight);
      const next = { top: Math.round(vv.offsetTop), height: Math.round(vv.height), keyboard: vv.height < tall * KEYBOARD_RATIO };
      setBox((prev) => (prev && prev.top === next.top && prev.height === next.height && prev.keyboard === next.keyboard ? prev : next));
    };
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, [active]);
  return active ? box : null;
}
