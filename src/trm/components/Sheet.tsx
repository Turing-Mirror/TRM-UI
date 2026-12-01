/**
 * 底部面板：手机上代替居中弹窗和下拉列表。
 *
 * 从屏幕底部升起，顶部有一条拖动条。按住拖动条或面板顶部往下拉，面板跟手；
 * 松手时拉过面板高度的四分之一，或往下甩得够快，就关闭，否则弹回。往上拉有阻力。
 * 点遮罩或按 Esc 关闭。动画都用 CSS 过渡，拖到一半松手也能从当前位置接着走。
 */
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useModalKeys } from "../hooks/useModalKeys";
import { OUT_MS, usePresence } from "./overlay";

export type BottomSheetProps = {
  open: boolean;
  onClose: () => void;
  /** 读屏用的名称。 */
  label: string;
  children: ReactNode;
  /** 关掉后不能拖动和点遮罩关闭（例如正在提交）。 */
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
/** 往上拉的阻力。 */
const RUBBER = 0.2;
/** 按下后移动超过这么多像素才算拖动。 */
const SLOP = 6;

export function SheetBody({ onClose, label, leaving, locked = false, children }: {
  onClose: () => void;
  label: string;
  leaving: boolean;
  locked?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const drag = useRef<{ id: number; y: number; t: number; dy: number; moved: boolean; samples: { y: number; t: number }[] } | null>(null);
  const latest = useRef({ onClose, locked });
  latest.current = { onClose, locked };
  useModalKeys(!leaving, ref, { onEscape: () => { if (!latest.current.locked) latest.current.onClose(); } });

  // 先以收起的位置画一帧，下一帧再升起，入场才有过渡。
  useLayoutEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const el = ref.current;
    if (el) el.style.transform = "";
  }, [leaving]);

  const close = () => {
    if (!latest.current.locked) latest.current.onClose();
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (leaving || locked || e.button !== 0 || !e.isPrimary) return;
    drag.current = { id: e.pointerId, y: e.clientY, t: e.timeStamp, dy: 0, moved: false, samples: [{ y: e.clientY, t: e.timeStamp }] };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = ref.current;
    if (!d || d.id !== e.pointerId || !el) return;
    const raw = e.clientY - d.y;
    if (!d.moved && Math.abs(raw) < SLOP) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      el.setAttribute("data-dragging", "");
    }
    d.dy = raw >= 0 ? raw : raw * RUBBER;
    d.samples.push({ y: e.clientY, t: e.timeStamp });
    if (d.samples.length > 5) d.samples.shift();
    el.style.transform = `translate3d(0, ${d.dy}px, 0)`;
  };
  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = ref.current;
    if (!d || d.id !== e.pointerId || !el) return;
    drag.current = null;
    if (!d.moved) return;
    el.removeAttribute("data-dragging");
    const a = d.samples[0];
    const b = d.samples[d.samples.length - 1];
    const fresh = e.timeStamp - b.t <= 80;
    const velocity = fresh ? (b.y - a.y) / Math.max(1, b.t - a.t) : 0;
    const height = el.offsetHeight || 1;
    if (d.dy > height * CLOSE_RATIO || (velocity > FLING && d.dy > 0)) {
      // 清掉跟手的位置，退场过渡从当前位置接着往下走。
      el.style.transform = "";
      latest.current.onClose();
      return;
    }
    el.style.transform = "";
  };

  return (
    // design-allow: 底部面板与居中弹窗同层，高于抽屉。
    <div className="sheet-scrim fixed inset-0 z-40" data-shown={shown && !leaving ? "" : undefined} onPointerDown={close}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        inert={leaving}
        className="sheet"
        data-shown={shown && !leaving ? "" : undefined}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div
          className="sheet-grip"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          <span className="sheet-handle" />
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}
