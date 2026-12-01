/**
 * 底部面板：手机上代替居中弹窗和下拉列表。
 *
 * 从屏幕底部升起。按住顶部拖动条，或在内容已滚到顶时往下拉，面板跟手，遮罩随之变淡；
 * 松手时拉过面板高度的四分之一或往下甩得够快就关闭，否则快速弹回。往上拉有渐近上限的阻力，
 * 面板下方有同色裙边，不会露出缝。点遮罩或按 Esc 关闭。软键盘弹起时面板贴在键盘上方。
 */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useModalKeys } from "../hooks/useModalKeys";
import { useVisualViewport } from "../lib/viewport";
import { OUT_MS, usePresence } from "./overlay";

export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  /** 读屏用的名称。 */
  label: string;
  children: ReactNode;
  /** 为真时不能拖动、点遮罩或按 Esc 关闭（例如正在提交）。 */
  locked?: boolean;
};

export function BottomSheet({ open, onClose, label, children, locked = false }: BottomSheetProps) {
  const { mounted, leaving } = usePresence(open, OUT_MS);
  if (!mounted) return null;
  return createPortal(
    <SheetBody onClose={onClose} label={label} leaving={leaving} locked={locked}>
      {children}
    </SheetBody>,
    document.body,
  );
}

/** 拉过面板高度的这个比例松手就关闭。 */
const CLOSE_RATIO = 0.25;
/** 往下甩的速度超过这个值（像素每毫秒）松手就关闭。 */
const FLING = 0.5;
/** 往上拉：初始阻力与最多能抬起的高度。 */
const RUBBER = 0.2;
const LIFT_MAX = 48;
/** 按下后移动超过这么多像素才算拖动。 */
const SLOP = 6;
/** 弹回用时；甩动关闭时剩余路程的用时范围。 */
const SNAP_MS = 200;
const FLING_MS = { min: 100, max: 200 };

type Drag = { y: number; dy: number; moved: boolean; fromBody: boolean; samples: { y: number; t: number }[] };

export function SheetBody({ onClose, label, leaving, locked = false, children }: {
  onClose: () => void;
  label: string;
  leaving: boolean;
  locked?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const drag = useRef<(Drag & { id: number }) | null>(null);
  const latest = useRef({ onClose, locked });
  latest.current = { onClose, locked };
  const box = useVisualViewport(!leaving);
  useModalKeys(!leaving, ref, { onEscape: () => { if (!latest.current.locked) latest.current.onClose(); } });

  // 先以收起的位置画出来，隔两帧再升起，入场一定有过渡。
  useEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setShown(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);

  // 退场时 data-shown 已撤掉，再清掉跟手位置，收起从当前位置接着往下走。
  useLayoutEffect(() => {
    if (!leaving) return;
    if (ref.current) ref.current.style.transform = "";
    if (scrimRef.current) scrimRef.current.style.opacity = "";
  }, [leaving]);

  const close = () => {
    if (!latest.current.locked) latest.current.onClose();
  };

  const start = (y: number, t: number, fromBody: boolean): Drag => ({ y, dy: 0, moved: false, fromBody, samples: [{ y, t }] });

  /** 跟手。返回是否已进入拖动。 */
  const follow = (d: Drag, y: number, t: number) => {
    const el = ref.current;
    if (!el) return false;
    const raw = y - d.y;
    if (!d.moved) {
      if (Math.abs(raw) < SLOP) return false;
      // 从内容区接管只认往下拉；换锚点，免得跨过阈值那一帧跳一下。
      if (d.fromBody && raw < 0) return false;
      d.moved = true;
      d.y = y;
      el.setAttribute("data-dragging", "");
      scrimRef.current?.setAttribute("data-dragging", "");
      return true;
    }
    const dy = y - d.y;
    d.dy = dy >= 0 ? dy : d.fromBody ? 0 : -LIFT_MAX * (1 - Math.exp((dy * RUBBER) / LIFT_MAX));
    d.samples.push({ y, t });
    while (d.samples.length > 2 && t - d.samples[0].t > 90) d.samples.shift();
    el.style.transform = `translate3d(0, ${d.dy}px, 0)`;
    const scrim = scrimRef.current;
    if (scrim) scrim.style.opacity = String(Math.max(0, 1 - Math.max(0, d.dy) / (el.offsetHeight || 1)));
    return true;
  };

  const settle = (d: Drag, t: number) => {
    const el = ref.current;
    const scrim = scrimRef.current;
    if (!el || !d.moved) return;
    el.removeAttribute("data-dragging");
    scrim?.removeAttribute("data-dragging");
    const a = d.samples[0];
    const b = d.samples[d.samples.length - 1];
    const fresh = t - b.t <= 80;
    const velocity = fresh ? (b.y - a.y) / Math.max(8, b.t - a.t) : 0;
    const height = el.offsetHeight || 1;
    if (d.dy > height * CLOSE_RATIO || (velocity > FLING && d.dy > 0)) {
      // 甩得越快，剩下的路走得越快，避免松手瞬间急刹。
      const remain = Math.max(0, height - d.dy);
      const ms = Math.min(FLING_MS.max, Math.max(FLING_MS.min, Math.round(remain / Math.max(velocity, 1.2))));
      el.style.transitionDuration = `${ms}ms`;
      if (scrim) scrim.style.transitionDuration = `${ms}ms`;
      latest.current.onClose();
      return;
    }
    el.style.transitionDuration = `${SNAP_MS}ms`;
    el.style.transform = "";
    if (scrim) scrim.style.opacity = "";
    el.addEventListener("transitionend", () => { el.style.transitionDuration = ""; }, { once: true });
  };

  // 拖动条：指针事件，双向跟手。
  const onGripDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (leaving || locked || e.button !== 0 || !e.isPrimary) return;
    drag.current = { id: e.pointerId, ...start(e.clientY, e.timeStamp, false) };
  };
  const onGripMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const wasMoved = d.moved;
    if (follow(d, e.clientY, e.timeStamp) && !wasMoved) {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* 合成事件没有真实指针 */ }
    }
  };
  const onGripEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    settle(d, e.timeStamp);
  };

  // 内容区：滚到顶后继续往下拉就接管为关闭手势。浏览器在 pan-y 上会抢走指针事件，所以用触摸事件。
  useEffect(() => {
    const body = bodyRef.current;
    if (!body || leaving || locked) return;
    let d: Drag | null = null;
    let x0 = 0;
    let blocked = false;
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) { d = null; return; }
      const touch = e.touches[0];
      x0 = touch.clientX;
      blocked = !atScrollTop(e.target, body);
      d = start(touch.clientY, e.timeStamp, true);
    };
    const onMove = (e: TouchEvent) => {
      if (!d || e.touches.length !== 1) return;
      const touch = e.touches[0];
      if (!d.moved) {
        if (Math.abs(touch.clientX - x0) > Math.abs(touch.clientY - d.y)) { d = null; return; }
        if (blocked || !atScrollTop(e.target, body)) return;
      }
      if (follow(d, touch.clientY, e.timeStamp) && e.cancelable) e.preventDefault();
    };
    const onEnd = (e: TouchEvent) => {
      if (d) settle(d, e.timeStamp);
      d = null;
    };
    body.addEventListener("touchstart", onStart, { passive: true });
    body.addEventListener("touchmove", onMove, { passive: false });
    body.addEventListener("touchend", onEnd);
    body.addEventListener("touchcancel", onEnd);
    return () => {
      body.removeEventListener("touchstart", onStart);
      body.removeEventListener("touchmove", onMove);
      body.removeEventListener("touchend", onEnd);
      body.removeEventListener("touchcancel", onEnd);
    };
  }, [leaving, locked]);

  const on = shown && !leaving ? "" : undefined;
  return (
    <div
      // design-allow: 底部面板与居中弹窗同层，高于抽屉。
      className="sheet-root fixed inset-0 z-40"
      data-leaving={leaving ? "" : undefined}
      data-kb={box?.keyboard ? "" : undefined}
      style={box ? { top: box.top, height: box.height, bottom: "auto" } : undefined}
    >
      <div ref={scrimRef} className="sheet-scrim" data-shown={on} onClick={close} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        inert={leaving}
        className="sheet"
        data-shown={on}
      >
        <div
          className="sheet-grip"
          data-locked={locked ? "" : undefined}
          onPointerDown={onGripDown}
          onPointerMove={onGripMove}
          onPointerUp={onGripEnd}
          onPointerCancel={onGripEnd}
        >
          <span className="sheet-handle" />
        </div>
        <div ref={bodyRef} className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

/** 从触点到内容区之间的纵向滚动容器都已滚到顶。 */
function atScrollTop(target: EventTarget | null, boundary: HTMLElement) {
  let el = target instanceof Element ? (target as HTMLElement) : null;
  while (el && el !== boundary) {
    const y = getComputedStyle(el).overflowY;
    if ((y === "auto" || y === "scroll") && el.scrollTop > 0) return false;
    el = el.parentElement;
  }
  return boundary.scrollTop <= 0;
}
