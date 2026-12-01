import { useCallback, useEffect, useLayoutEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { useKeyboardOpen } from "../lib/viewport";

export type DialItem<T extends string> = {
  id: T;
  label: ReactNode;
  /** 页签右上角的提示点。 */
  badge?: boolean;
  disabled?: boolean;
};

type Props<T extends string> = {
  items: DialItem<T>[];
  value: T;
  onChange: (id: T) => void;
  /** 拖动时经过的项。产品可以用它提前更新页标题，页面本身等松手再换。 */
  onPreview?: (id: T) => void;
  /** 读屏用的导航名称。 */
  label: string;
  /** 软键盘弹起时收起导航，默认开启。 */
  hideOnKeyboard?: boolean;
  className?: string;
};

/**
 * 手机屏幕底部的转盘式页签导航。
 *
 * 选中项始终在正中，下面垫一块与顶部分段控件同款的玻璃滑块。左右拨动整排页签，
 * 像拨老式电话的转盘：跟手移动，松手按甩出的速度停到最近的一项并切换页面；
 * 拖出两端有阻力，松手弹回。点两侧可见的页签直接转到那一项。
 *
 * - 离中心越远的页签越小、越淡，两端渐隐。
 * - 页面在松手时才切换；拖动途中经过的项只通过 onPreview 告知。
 * - 拨过每一项时，支持振动的设备轻振一次，不支持的让滑块轻轻一缩作为刻度。
 * - 弹簧参数与 SegmentControl 相同，两处手感一致。
 */
export function DialNav<T extends string>({ items, value, onChange, onPreview, label, hideOnKeyboard = true, className = "" }: Props<T>) {
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const btnRefs = useRef<Map<T, HTMLButtonElement>>(new Map());
  const latest = useRef({ items, value, onChange, onPreview });
  latest.current = { items, value, onChange, onPreview };
  const sim = useRef<Dial | null>(null);
  const keyboard = useKeyboardOpen(hideOnKeyboard);

  const measure = useCallback((): Geometry => {
    const view = viewRef.current;
    const slots = latest.current.items.map((it) => {
      const el = btnRefs.current.get(it.id);
      const x = el?.offsetLeft ?? 0;
      const w = el?.offsetWidth ?? 0;
      return { id: it.id as string, c: x + w / 2, w, disabled: Boolean(it.disabled), el: el ?? null };
    });
    return { half: (view?.clientWidth ?? 0) / 2, slots };
  }, []);

  if (!sim.current) {
    sim.current = new Dial({
      measure,
      paint: (f) => paintDial(f, trackRef.current, thumbRef.current),
      choose: (id) => {
        if (id !== latest.current.value) latest.current.onChange(id as T);
      },
      preview: (id) => latest.current.onPreview?.(id as T),
      tick: () => tickFeedback(thumbRef.current),
    });
  }
  useEffect(() => () => sim.current?.stop(), []);
  useLayoutEffect(() => {
    sim.current?.target(value);
  }, [value]);
  const itemsKey = items.map((it) => it.id).join("\0");
  useEffect(() => {
    const view = viewRef.current;
    if (!view || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => sim.current?.settle());
    ro.observe(view);
    for (const el of btnRefs.current.values()) ro.observe(el);
    sim.current?.settle();
    return () => ro.disconnect();
  }, [itemsKey]);

  const drag = useRef<{ id: number; moved: boolean; px: number } | null>(null);
  const suppressClick = useRef(false);

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    suppressClick.current = false;
    if (e.button !== 0 || (e.pointerType === "touch" && !e.isPrimary)) return;
    drag.current = { id: e.pointerId, moved: false, px: e.clientX };
    sim.current?.grab(e.clientX, e.timeStamp);
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (!d.moved && Math.abs(e.clientX - d.px) < TAP_SLOP) return;
    if (!d.moved) {
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* 合成事件没有真实指针 */ }
      // 跨过点按阈值这一帧重新取锚点，开始跟手时不跳。
      sim.current?.grab(e.clientX, e.timeStamp);
    }
    d.moved = true;
    sim.current?.move(e.clientX, e.timeStamp);
  };
  const finish = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    // 拖过之后紧跟的 click 不算点击。按得久的静止点按仍算点击。
    suppressClick.current = d.moved;
    sim.current?.release(e.timeStamp, d.moved);
  };

  const step = (delta: number) => {
    const list = latest.current.items;
    let i = list.findIndex((it) => it.id === latest.current.value);
    for (let n = 0; n < list.length; n++) {
      i = Math.min(list.length - 1, Math.max(0, i + delta));
      if (!list[i].disabled) break;
      if (i === 0 || i === list.length - 1) return null;
    }
    return list[i]?.disabled ? null : list[i]?.id ?? null;
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const list = latest.current.items.filter((it) => !it.disabled);
    const id = e.key === "Home" ? list[0]?.id
      : e.key === "End" ? list[list.length - 1]?.id
      : e.key === "ArrowRight" ? step(1)
      : e.key === "ArrowLeft" ? step(-1)
      : null;
    if (!id || id === latest.current.value) return;
    e.preventDefault();
    btnRefs.current.get(id)?.focus({ preventScroll: true });
    onChange(id);
  };

  // 横向滚轮与触控板：原生非被动监听，吃掉横滑，免得触发浏览器后退。
  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    let acc = 0;
    const onWheel = (e: WheelEvent) => {
      const dx = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!dx) return;
      e.preventDefault();
      acc += dx;
      if (Math.abs(acc) < WHEEL_STEP) return;
      const id = stepRef.current(Math.sign(acc));
      acc = 0;
      if (id && id !== latest.current.value) latest.current.onChange(id);
    };
    view.addEventListener("wheel", onWheel, { passive: false });
    return () => view.removeEventListener("wheel", onWheel);
  }, []);

  const selectedIndex = items.findIndex((it) => it.id === value);

  return (
    <nav aria-label={label} className={`dial-nav ${className}`} data-hidden={keyboard ? "" : undefined}>
      <div
        ref={viewRef}
        className="dial-view"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
      >
        <span ref={thumbRef} aria-hidden className="dial-thumb">
          <span className="seg-glass dial-glass" />
        </span>
        <div className="dial-mask">
          <div ref={trackRef} role="tablist" aria-label={label} aria-orientation="horizontal" className="dial-track">
            {items.map((it, i) => {
              const on = it.id === value;
              return (
                <button
                  key={it.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  tabIndex={on || (selectedIndex < 0 && i === 0) ? 0 : -1}
                  disabled={it.disabled}
                  data-on={on ? "" : undefined}
                  ref={(el) => {
                    if (el) btnRefs.current.set(it.id, el);
                    else btnRefs.current.delete(it.id);
                  }}
                  onKeyDown={onKeyDown}
                  onClick={(e) => {
                    if (suppressClick.current) {
                      suppressClick.current = false;
                      if (e.detail !== 0) return;
                    }
                    if (it.id !== value) onChange(it.id);
                  }}
                  className="dial-item"
                >
                  <span className="dial-label">
                    {it.label}
                    {it.badge ? <span aria-hidden className="dial-badge" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

/** 点按与拖动的分界：移动不到这么多像素算一次点击。 */
const TAP_SLOP = 8;
/** 滚轮或触控板横向累计这么多像素翻一项。 */
const WHEEL_STEP = 60;
/** 与 SegmentControl 一致的弹簧、松手预判与拖出两端的阻力。 */
const SPRING = { k: 420, zeta: 0.74 };
const PROJECT = 0.16;
const RUBBER = 0.32;
/** 估算松手速度用的时间窗口（毫秒）与弹簧初速度上限（像素每秒）。 */
const SAMPLE_MS = 90;
const V_MAX = 1400;
/** 离中心最远处的缩放与不透明度。 */
const FAR = { scale: 0.88, opacity: 0.6 };

type Slot = { id: string; c: number; w: number; disabled: boolean; el: HTMLButtonElement | null };
type Geometry = { half: number; slots: Slot[] };
type Frame = { o: number; w: number; moving: boolean; geo: Geometry; near: string | null };

function paintDial(f: Frame, track: HTMLElement | null, thumb: HTMLElement | null) {
  if (!track || !thumb) return;
  // 静止时按设备像素对齐，并退回 translateX，文字不发糊。
  const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
  const snap = (v: number) => Math.round(v * dpr) / dpr;
  const o = f.moving ? f.o : snap(f.o);
  track.style.transform = f.moving ? `translate3d(${o}px, 0, 0)` : `translateX(${o}px)`;
  const w = f.moving ? f.w : snap(f.w);
  thumb.style.width = `${w}px`;
  thumb.style.opacity = w > 0 ? "1" : "0";
  if (f.moving) track.setAttribute("data-moving", "");
  else track.removeAttribute("data-moving");
  const reach = Math.max(1, f.geo.half);
  for (const s of f.geo.slots) {
    if (!s.el) continue;
    const t = Math.min(Math.abs(s.c + o - f.geo.half) / reach, 1);
    s.el.style.transform = `scale(${(1 - (1 - FAR.scale) * t).toFixed(4)})`;
    s.el.style.opacity = (1 - (1 - FAR.opacity) * t).toFixed(4);
    if (s.id === f.near) s.el.setAttribute("data-near", "");
    else s.el.removeAttribute("data-near");
  }
}

/** 拨过一项：能振动的轻振一次，不能振动的让滑块缩一下。 */
function tickFeedback(thumb: HTMLElement | null) {
  const nav = typeof navigator !== "undefined" ? navigator : null;
  if (nav && typeof nav.vibrate === "function") {
    try {
      if (nav.vibrate(8)) return;
    } catch {
      // 没有用户手势时部分浏览器会抛错，退回到视觉刻度。
    }
  }
  const glass = thumb?.firstElementChild as HTMLElement | null;
  if (!glass || typeof glass.animate !== "function") return;
  if (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  glass.animate(
    [{ transform: "scale(1)" }, { transform: "scale(0.94)", offset: 0.35 }, { transform: "scale(1)" }],
    { duration: TICK_MS, easing: "ease-out" },
  );
}

/** 视觉刻度的时长。 */
const TICK_MS = 100;

/**
 * 转盘的运动：整排页签的偏移 o 与滑块宽度 w 各是一个弹簧。
 * 拖动时 o 直接跟手，w 按中心位置在相邻两项之间插值。每帧直接写样式，不经过 React。
 */
class Dial {
  private o = 0;
  private v = 0;
  private w = 0;
  private vw = 0;
  private to = 0;
  private tw = 0;
  private goal: string | null = null;
  private held = false;
  private grabAt = { px: 0, o: 0 };
  private samples: { o: number; t: number }[] = [];
  private raf = 0;
  private last = 0;
  private placed = false;
  private near: string | null = null;
  private geo: Geometry = { half: 0, slots: [] };
  private reduce = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  constructor(private io: {
    measure: () => Geometry;
    paint: (f: Frame) => void;
    choose: (id: string) => void;
    preview: (id: string) => void;
    tick: () => void;
  }) {}

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** 让某一项停到正中。 */
  target(id: string) {
    this.goal = id;
    this.geo = this.io.measure();
    const slot = this.geo.slots.find((s) => s.id === id);
    if (!slot || slot.w === 0) return;
    this.to = this.geo.half - slot.c;
    this.tw = slot.w;
    this.near = id;
    if (!this.placed || this.reduce) {
      this.placed = true;
      this.o = this.to;
      this.w = this.tw;
      this.v = this.vw = 0;
      this.draw(false);
      return;
    }
    this.kick();
  }

  /** 尺寸、字体或语言变了：重新量一次，没在动就直接放到位。 */
  settle() {
    if (this.goal === null) return;
    this.geo = this.io.measure();
    const slot = this.geo.slots.find((s) => s.id === this.goal);
    if (!slot || slot.w === 0) return;
    this.to = this.geo.half - slot.c;
    this.tw = slot.w;
    if (!this.raf && !this.held) {
      this.placed = true;
      this.o = this.to;
      this.w = this.tw;
      this.draw(false);
    }
  }

  grab(px: number, t: number) {
    this.held = true;
    this.geo = this.io.measure();
    this.grabAt = { px, o: this.o };
    this.samples = [{ o: this.o, t }];
    this.v = 0;
  }

  move(px: number, t: number) {
    if (!this.held) return;
    const { slots, half } = this.geo;
    if (!slots.length) return;
    // o 的合法范围：第一项居中到最后一项居中。
    const max = half - slots[0].c;
    const min = half - slots[slots.length - 1].c;
    let o = this.grabAt.o + (px - this.grabAt.px);
    if (o > max) o = max + (o - max) * RUBBER;
    if (o < min) o = min + (o - min) * RUBBER;
    this.o = o;
    this.tw = widthAt(slots, half - o) ?? this.tw;
    this.samples.push({ o, t });
    while (this.samples.length > 2 && t - this.samples[0].t > SAMPLE_MS) this.samples.shift();
    const near = nearest(slots, half - o);
    if (near && near.id !== this.near) {
      this.near = near.id;
      this.io.tick();
      this.io.preview(near.id);
    }
    this.kick();
  }

  release(t: number, moved: boolean) {
    if (!this.held) return;
    this.held = false;
    if (!moved) {
      this.kick();
      return;
    }
    const a = this.samples[0];
    const b = this.samples[this.samples.length - 1];
    const dt = Math.max(8, (b?.t ?? t) - (a?.t ?? t)) / 1000;
    const stale = t - (b?.t ?? t) > 80;
    const raw = stale || !a || !b ? 0 : (b.o - a.o) / dt;
    const pick = nearest(this.geo.slots, this.geo.half - (this.o + raw * PROJECT));
    // 预判用原始速度；交给弹簧的初速度限幅，快甩时不冲过头。
    this.v = Math.max(-V_MAX, Math.min(V_MAX, raw));
    if (!pick) return;
    this.goal = pick.id;
    this.to = this.geo.half - pick.c;
    this.tw = pick.w;
    if (this.reduce) {
      this.near = pick.id;
      this.o = this.to;
      this.w = this.tw;
      this.v = this.vw = 0;
      this.draw(false);
    } else {
      this.kick();
    }
    this.io.choose(pick.id);
  }

  private kick() {
    if (this.raf) return;
    this.last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - this.last) / 1000);
      this.last = now;
      this.tick(dt);
      const resting = !this.held && Math.abs(this.o - this.to) < 0.3 && Math.abs(this.v) < 4 && Math.abs(this.w - this.tw) < 0.3 && Math.abs(this.vw) < 4;
      if (resting) {
        this.o = this.to;
        this.w = this.tw;
        this.v = this.vw = 0;
        this.raf = 0;
        this.draw(false);
        return;
      }
      this.draw(true);
      this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  private tick(dt: number) {
    const c = 2 * Math.sqrt(SPRING.k) * SPRING.zeta;
    const aw = -SPRING.k * (this.w - this.tw) - c * this.vw;
    this.vw += aw * dt;
    this.w += this.vw * dt;
    if (this.held) return;
    const a = -SPRING.k * (this.o - this.to) - c * this.v;
    this.v += a * dt;
    this.o += this.v * dt;
    // 松手后滑过的每一项也亮一下、给一次刻度。
    const pass = nearest(this.geo.slots, this.geo.half - this.o);
    if (pass && pass.id !== this.near) {
      this.near = pass.id;
      this.io.tick();
    }
  }

  private draw(moving: boolean) {
    this.io.paint({ o: this.o, w: this.w, moving, geo: this.geo, near: this.near });
  }
}

function nearest(slots: Slot[], center: number) {
  let best: Slot | null = null;
  for (const s of slots) {
    if (s.disabled) continue;
    if (!best || Math.abs(s.c - center) < Math.abs(best.c - center)) best = s;
  }
  return best;
}

/** 中心落在两项之间时，滑块宽度按距离在两项宽度之间插值。 */
function widthAt(slots: Slot[], center: number) {
  if (!slots.length) return null;
  if (center <= slots[0].c) return slots[0].w;
  for (let i = 0; i < slots.length - 1; i++) {
    const a = slots[i];
    const b = slots[i + 1];
    if (center <= b.c) {
      const t = (center - a.c) / Math.max(1, b.c - a.c);
      return a.w + (b.w - a.w) * t;
    }
  }
  return slots[slots.length - 1].w;
}
