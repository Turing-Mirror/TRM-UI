import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePresence } from "./overlay";
import { TIP_PANEL, placeTip, type TipPos } from "./Tooltip";

/**
 * 单行文字放不下时，末端渐隐，悬停显示全文。不用省略号。
 *
 * 换一种语言，同一个位置的文字长度可能翻倍。省略号把最后几个字换成「…」，
 * 用户既看不出后面还剩多少，也没有办法看到全文。渐隐保留了能放下的每一个字，
 * 同时示意后面还有内容；鼠标移上去就能看到全文。
 *
 * 在应用根部挂一次即可。它负责页面上所有带 `truncate` 或 `data-fade` 的元素：
 * 只有内容真的超出宽度时才加 `data-faded`，渐隐由样式表画，全文提示由这里画。
 * `data-fade` 用于不想要 Tailwind `truncate` 的地方，元素自己负责
 * `overflow: hidden` 和 `white-space: nowrap`。
 *
 * 提示文字优先取元素的 `title`（同时去掉它，免得系统提示再弹一次），
 * 其次取 `data-fade-title`，最后取元素的文字。
 */

const SELECTOR = ".truncate, [data-fade]";
/** 宽度计算有亚像素误差，差一像素以内不算超出。 */
const SLACK = 1;
/**
 * DOM 变化后等这么久再统一量一遍，连续的变化只量一次。不用 requestAnimationFrame：
 * 窗口最小化或被遮住时它不触发，换语言后的文字就一直没有标记。
 */
const SCAN_DELAY_MS = 30;
/** 鼠标离开后提示多留一会儿，划过相邻元素时不至于闪。 */
const LEAVE_MS = 100;

function overflowing(el: HTMLElement) {
  return el.scrollWidth > el.clientWidth + SLACK;
}

function mark(el: HTMLElement) {
  const over = overflowing(el);
  if (over === el.hasAttribute("data-faded")) return;
  if (over) {
    el.setAttribute("data-faded", "");
    const title = el.getAttribute("title");
    if (title) {
      el.setAttribute("data-fade-title", title);
      el.removeAttribute("title");
    }
  } else {
    el.removeAttribute("data-faded");
  }
}

function fullText(el: HTMLElement) {
  return (el.getAttribute("data-fade-title") || el.textContent || "").trim();
}

export function FadeOverflow() {
  // 收起时保留最后一条，退场动画里还要显示它。
  const [tip, setTip] = useState<{ text: string; anchor: HTMLElement; open: boolean } | null>(null);
  const { mounted, leaving } = usePresence(Boolean(tip?.open));
  const bubble = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<TipPos | null>(null);

  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const watched = new Set<HTMLElement>();
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) mark(e.target as HTMLElement);
    });
    let timer = 0;
    // 文字变了但元素尺寸没变（换语言、换内容）时 ResizeObserver 不会通知，
    // 所以每次 DOM 变化后整体再量一遍。
    const scan = () => {
      timer = 0;
      for (const el of watched) {
        if (!el.isConnected) {
          ro.unobserve(el);
          watched.delete(el);
        }
      }
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (!watched.has(el)) {
          watched.add(el);
          ro.observe(el);
        }
        mark(el);
      });
    };
    const schedule = () => {
      if (!timer) timer = window.setTimeout(scan, SCAN_DELAY_MS);
    };
    scan();
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "data-fade"] });
    document.fonts?.addEventListener?.("loadingdone", schedule);
    return () => {
      if (timer) window.clearTimeout(timer);
      mo.disconnect();
      ro.disconnect();
      document.fonts?.removeEventListener?.("loadingdone", schedule);
    };
  }, []);

  useEffect(() => {
    let timer = 0;
    let current: HTMLElement | null = null;
    const hide = () => setTip((prev) => (prev?.open ? { ...prev, open: false } : prev));
    const over =(e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-faded]") ?? null;
      if (el === current) {
        if (timer) window.clearTimeout(timer);
        timer = 0;
        return;
      }
      if (!el) return;
      if (timer) window.clearTimeout(timer);
      timer = 0;
      current = el;
      const text = fullText(el);
      if (text) setTip({ text, anchor: el, open: true });
      else hide();
    };
    const out = (e: PointerEvent) => {
      if (!current) return;
      const to = e.relatedTarget as Node | null;
      if (to && current.contains(to)) return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        current = null;
        hide();
      }, LEAVE_MS);
    };
    // 滚动、改窗口大小、点击时直接收起，不追着锚点跑。
    const close = () => {
      current = null;
      hide();
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.addEventListener("pointerdown", close, true);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    return () => {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("pointerdown", close, true);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
    };
  }, []);

  // 先挂上去（不可见）量一次尺寸，再定位。
  useLayoutEffect(() => {
    const b = bubble.current?.getBoundingClientRect();
    if (!tip?.open || !b) return;
    setPos(placeTip(tip.anchor.getBoundingClientRect(), b));
  }, [tip, mounted]);

  if (!mounted || !tip) return null;
  return createPortal(
    <div
      ref={bubble}
      role={leaving ? undefined : "tooltip"}
      aria-hidden={leaving || undefined}
      className={[TIP_PANEL, leaving ? "tooltip-out" : "tooltip-in"].join(" ")}
      style={{
        left: pos?.left ?? -9999,
        top: pos?.top ?? -9999,
        visibility: pos ? "visible" : "hidden",
        transformOrigin: pos ? `${pos.originX}px ${pos.below ? "top" : "bottom"}` : undefined,
      }}
    >
      {tip.text}
    </div>,
    document.body,
  );
}
