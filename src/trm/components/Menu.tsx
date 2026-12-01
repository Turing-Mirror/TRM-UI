/**
 * 浮出来的小层：右键菜单、「…」菜单、下拉选择、输入名字的小弹窗。
 *
 * 下拉一律从控件下方展开、左边对齐，不像系统原生列表那样盖在控件上、
 * 只露一个尖角。下方放不下时改从上方展开。
 */
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "../i18n";
import { Icon, type IconName } from "./Icon";
import { Modal, OUT_MS, useLatest, usePresence } from "./overlay";
import { usePaneOn } from "./motion";
import { usePageActive } from "./PageHost";
import { Btn } from "./ui";

export type Anchor = { x: number; y: number; w: number; h: number };

export const anchorOf = (el: Element): Anchor => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};
const pointAnchor = (x: number, y: number): Anchor => ({ x, y, w: 0, h: 0 });

/**
 * 浮层归哪一块区域。浮层挂在 body 上，不在打开它的区域里；区域要判断「指针还在不在我这儿」
 * （比如悬停展开的侧栏）时，给里面包一层 PopoverOwner，再认浮层上的 data-popover-owner。
 */
export const PopoverOwner = createContext<string | undefined>(undefined);

const GAP = 6;
const EDGE = 8;

/** 贴着 anchor 摆放一块浮层。side="below" 从下方展开；"right" 从右侧展开（子菜单）。 */
export function Popover({
  anchor,
  onClose,
  children,
  minWidth,
  side = "below",
  label,
  leaving = false,
  autoFocus = false,
  trigger,
}: {
  anchor: Anchor;
  onClose: () => void;
  children: ReactNode;
  minWidth?: number;
  side?: "below" | "right";
  label?: string;
  /** 正在收起：放完收起动画再卸下，这期间不接鼠标。 */
  leaving?: boolean;
  /** 显示后把焦点放进来：优先 [data-autofocus]，否则第一个可用按钮。 */
  autoFocus?: boolean;
  /**
   * 打开这个浮层的控件。点在它身上不算「点外面」——否则按下那一刻浮层先收、
   * 同一个 click 接着落在按钮上又把它打开，想收起反而重播一遍展开动画。
   * 按钮要不要接着收起由它自己的 click 决定。
   */
  trigger?: Element | null;
}) {
  const owner = useContext(PopoverOwner);
  const box = useRef<HTMLDivElement>(null);
  // 所在的页或分栏被切走：浮层跟着收起，不留在别的页上面
  const pageOn = usePageActive();
  const paneOn = usePaneOn();
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!pageOn || !paneOn) closeRef.current();
  }, [pageOn, paneOn]);
  const [pos, setPos] = useState<{ left: number; top: number; up: boolean } | null>(null);

  // 第一帧还没摆好位置、是隐藏的，那时设焦点会落空，所以等位置算好再设
  useEffect(() => {
    const el = box.current;
    if (!autoFocus || !pos || !el || el.contains(document.activeElement)) return;
    const target = el.querySelector<HTMLElement>("[data-autofocus]") ?? el.querySelector<HTMLElement>("button:not(:disabled)");
    target?.focus({ preventScroll: true });
  }, [autoFocus, pos]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const { width, height } = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = side === "right" ? anchor.x + anchor.w + 2 : anchor.x;
    let top = side === "right" ? anchor.y - 6 : anchor.y + anchor.h + GAP;
    let up = false;
    if (side === "right" && left + width > vw - EDGE) left = anchor.x - width - 2;
    if (top + height > vh - EDGE) {
      top = side === "right" ? vh - EDGE - height : anchor.y - height - GAP;
      up = side !== "right";
    }
    left = Math.max(EDGE, Math.min(left, vw - EDGE - width));
    top = Math.max(EDGE, top);
    setPos({ left, top, up });
  }, [anchor, side]);

  useEffect(() => {
    if (leaving) return;
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (box.current?.contains(t)) return;
      // 子菜单在另一个层里；点在任何一层菜单里都不算点外面
      if ((t as HTMLElement).closest?.("[data-popover]")) return;
      // 点在触发控件上：留给它的 click 去决定收起还是换位置
      if (trigger instanceof Element && trigger.contains(t)) return;
      onClose();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
        // 焦点回到打开它的控件，键盘用户不会丢掉位置
        if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
      }
    };
    const blur = () => onClose();
    // 外面滚动时浮层会和控件错开，直接收起；浮层自己里面的滚动不算
    const scroll = (e: Event) => {
      if (!(e.target instanceof Element && e.target.closest("[data-popover]"))) onClose();
    };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("keydown", key, true);
    window.addEventListener("resize", blur);
    window.addEventListener("scroll", scroll, true);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("resize", blur);
      window.removeEventListener("scroll", scroll, true);
    };
  }, [onClose, leaving, trigger]);

  return createPortal(
    <div
      ref={box}
      data-popover
      data-popover-owner={owner}
      role="menu"
      inert={leaving}
      aria-label={label}
      className={`fixed z-[100] p-1 bg-[var(--surface)] rounded-[calc(var(--rs)+4px)] shadow-[var(--pop-shadow)] ${pos ? (leaving ? "menu-out pointer-events-none" : pos.up ? "menu-in-up" : "menu-in") : "invisible"}`}
      style={{ left: pos?.left ?? 0, top: pos?.top ?? 0, minWidth: Math.min(window.innerWidth - EDGE * 2, Math.max(minWidth ?? 0, 180)), maxWidth: `calc(100vw - ${EDGE * 2}px)`, maxHeight: `calc(100dvh - ${EDGE * 2}px)`, overflowY: "auto" }}
    >
      {children}
    </div>,
    document.body,
  );
}

export type MenuItem =
  | {
      id: string;
      label: string;
      icon?: IconName;
      danger?: boolean;
      checked?: boolean;
      disabled?: boolean;
      /** 选中后菜单是否保持打开。连续勾选多项时用。 */
      keep?: boolean;
      onSelect?: () => void;
      items?: MenuItem[];
    }
  | { id: string; gap: true };

/** 一张菜单。项之间不画线，分组靠一小段空白。 */
export function Menu({ anchor, items, onClose, side, leaving, trigger }: { anchor: Anchor; items: MenuItem[]; onClose: () => void; side?: "below" | "right"; leaving?: boolean; trigger?: Element | null }) {
  const [sub, setSub] = useState<{ id: string; anchor: Anchor } | null>(null);
  const subItems = sub ? items.find((i) => i.id === sub.id) : undefined;
  return (
    <Popover anchor={anchor} onClose={onClose} side={side} leaving={leaving} trigger={trigger} autoFocus={side !== "right"}>
      <MenuKeys>
      {items.map((it) =>
        "gap" in it ? (
          <div key={it.id} className="h-1.5" />
        ) : (
          <button
            key={it.id}
            type="button"
            role={it.checked === undefined ? "menuitem" : "menuitemcheckbox"}
            aria-checked={it.checked}
            disabled={it.disabled}
            onPointerEnter={(e) => setSub(it.items ? { id: it.id, anchor: anchorOf(e.currentTarget) } : null)}
            onClick={(e) => {
              if (it.items) {
                setSub({ id: it.id, anchor: anchorOf(e.currentTarget) });
                return;
              }
              it.onSelect?.();
              if (!it.keep) onClose();
            }}
            className={[
              "w-full flex items-center gap-2.5 h-8 px-2.5 rounded-[var(--rs)] border-0 bg-transparent cursor-pointer text-left text-[13px] whitespace-nowrap",
              "enabled:hover:bg-[color-mix(in_srgb,var(--ink)_6%,transparent)] disabled:opacity-40 disabled:cursor-default",
              it.danger ? "text-[var(--danger-text)]" : "text-[var(--ink)]",
              sub?.id === it.id ? "bg-[color-mix(in_srgb,var(--ink)_6%,transparent)]" : "",
            ].join(" ")}
          >
            <span className="w-4 flex-none grid place-items-center text-[var(--ink-muted)]">
              {it.checked ? <Icon name="check" size={15} className="text-[var(--accent)]" /> : it.icon ? <Icon name={it.icon} size={15} /> : null}
            </span>
            <span className="flex-1">{it.label}</span>
            {it.items ? <Icon name="chevron" size={13} className="text-[var(--meta)]" /> : null}
          </button>
        ),
      )}
      </MenuKeys>
      {sub && subItems && "items" in subItems && subItems.items ? (
        <Menu anchor={sub.anchor} items={subItems.items} onClose={onClose} side="right" leaving={leaving} />
      ) : null}
    </Popover>
  );
}

/** 菜单项的键盘操作：方向键、Home、End 在项之间移动。打开时的焦点由 Popover 设。 */
function MenuKeys({ children }: { children: ReactNode }) {
  return (
    <div
      onKeyDown={(e) => {
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
        e.preventDefault();
        const buttons = [...e.currentTarget.querySelectorAll<HTMLButtonElement>(":scope > button:not(:disabled)")];
        const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const next = e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1 : (at + (e.key === "ArrowUp" ? -1 : 1) + buttons.length) % buttons.length;
        buttons[next]?.focus();
      }}
    >
      {children}
    </div>
  );
}

type MenuState = { anchor: Anchor; items: MenuItem[]; trigger: Element | null; leaving?: boolean };

/** 右键菜单与「…」菜单共用：open 接鼠标事件（右键时按指针位置）或元素（按钮下方）。 */
export function useMenu() {
  const [state, setState] = useState<MenuState | null>(null);
  // setState 的 updater 不保证当场执行，要同步读当前状态得自己留一份
  const cur = useRef<MenuState | null>(null);
  // 上一次收起留下的计时器。不清掉的话，收起、重开、再收起时，
  // 旧计时器会提前把正在收起的菜单卸下，动画放到一半就没了。
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const set = (next: MenuState | null | ((s: MenuState | null) => MenuState | null)) => {
    const v = typeof next === "function" ? next(cur.current) : next;
    cur.current = v;
    setState(v);
  };
  // 收起时先标为收起中，放完动画再卸下
  const close = () => {
    set((st) => (st ? { ...st, leaving: true } : st));
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => set((st) => (st?.leaving ? null : st)), OUT_MS);
  };
  const open = (from: MouseEvent | Element, items: MenuItem[]) => {
    window.clearTimeout(timer.current);
    if (from instanceof Element) {
      const st = cur.current;
      // 菜单开着时再点同一个按钮是收起；换个按钮则挪过去接着开
      if (st && !st.leaving && st.trigger === from) {
        close();
        return;
      }
      set({ anchor: anchorOf(from), items, trigger: from });
      return;
    }
    from.preventDefault();
    from.stopPropagation();
    set({ anchor: pointAnchor(from.clientX, from.clientY), items, trigger: null });
  };
  const node = state ? <Menu anchor={state.anchor} items={state.items} onClose={close} leaving={state.leaving} trigger={state.trigger} /> : null;
  /** 菜单此刻开在哪个控件上（收起中不算）。打开它的按钮据此翻转箭头。 */
  const openOn = state && !state.leaving ? state.trigger : null;
  return { open, node, openOn };
}

/**
 * 打开菜单的按钮：文字加一个向下的箭头，菜单展开时箭头翻过来，收起时翻回去。
 * 下拉选择（Dropdown）的箭头是同一种行为。
 */
export function MenuBtn({ label, items }: { label: string; items: MenuItem[] }) {
  const menu = useMenu();
  const box = useRef<HTMLSpanElement>(null);
  const open = Boolean(menu.openOn && box.current?.contains(menu.openOn));
  return (
    <span ref={box} className="inline-flex">
      <Btn onClick={(e) => menu.open(e.currentTarget, items)} on={open}>
        <span className="inline-flex items-center gap-1.5" aria-expanded={open}>
          {label}
          <Icon name="down" size={14} className={`transition-transform duration-300 ease-[var(--ease)] ${open ? "rotate-180" : ""}`} />
        </span>
      </Btn>
      {menu.node}
    </span>
  );
}

/** 下拉选择。代替原生 select：列表从控件下方展开，不盖住控件本身。 */
export function Dropdown<T extends string>({
  value,
  options,
  onChange,
  full = false,
  label,
  quiet = false,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (v: T) => void;
  full?: boolean;
  label?: string;
  /** 没有边框，只是一段可点的文字。放在标题栏、页头这类地方。 */
  quiet?: boolean;
}) {
  const btn = useRef<HTMLButtonElement>(null);
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const current = options.find((o) => o.id === value);
  const [hi, setHi] = useState(0);
  // 收起时列表照原样留着，放完收起动画再卸下。收起的那一帧就要接上，
  // 不能先卸掉、下一帧再挂回来放动画：那样会先闪没、再从别处冒出来一下。
  const { mounted } = usePresence(Boolean(anchor));
  const shown = useLatest(anchor);
  const openList = () => {
    if (!btn.current) return;
    setHi(Math.max(0, options.findIndex((o) => o.id === value)));
    setAnchor(anchorOf(btn.current));
  };
  const pick = (v: T) => {
    onChange(v);
    setAnchor(null);
    btn.current?.focus();
  };
  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={Boolean(anchor)}
        aria-label={label}
        onClick={() => (anchor ? setAnchor(null) : openList())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            openList();
          }
        }}
        className={[
          "inline-flex items-center gap-1.5 text-[13px] text-[var(--ink)] cursor-pointer rounded-[var(--rs)] border-0 transition-colors",
          quiet
            ? "bg-transparent px-2 h-8 hover:bg-[color-mix(in_srgb,var(--ink)_6%,transparent)]"
            : "bg-transparent pl-3.5 pr-2.5 h-[34px] shadow-[inset_0_0_0_1px_var(--line)] hover:shadow-[inset_0_0_0_1px_var(--focus-line)] focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_1px_var(--focus-line)]",
          full ? "w-full" : "",
          anchor ? "!shadow-[inset_0_0_0_1px_var(--focus-line)]" : "",
        ].join(" ")}
      >
        <span className="truncate flex-1 text-left">{current?.label ?? value}</span>
        <Icon name="down" size={14} className={`text-[var(--meta)] transition-transform duration-300 ease-[var(--ease)] ${anchor ? "rotate-180" : ""}`} />
      </button>
      {mounted && shown ? (
        <Popover anchor={shown} onClose={() => setAnchor(null)} minWidth={shown.w} label={label} leaving={!anchor} trigger={btn.current} autoFocus>
          <div
            role="listbox"
            tabIndex={-1}
            data-autofocus
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(options.length - 1, h + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(0, h - 1)); }
              if (e.key === "Enter" || e.key === " ") { e.preventDefault(); const o = options[hi]; if (o) pick(o.id); }
              if (e.key === "Tab") setAnchor(null);
            }}
            className="outline-none"
          >
            {options.map((o, i) => (
              <div
                key={o.id}
                role="option"
                aria-selected={o.id === value}
                onPointerEnter={() => setHi(i)}
                onClick={() => pick(o.id)}
                className={`flex items-center gap-2.5 h-8 px-2.5 rounded-[var(--rs)] cursor-pointer text-[13px] whitespace-nowrap ${i === hi ? "bg-[color-mix(in_srgb,var(--ink)_6%,transparent)]" : ""}`}
              >
                <span className="w-4 flex-none">{o.id === value ? <Icon name="check" size={15} className="text-[var(--accent)]" /> : null}</span>
                {o.label}
              </div>
            ))}
          </div>
        </Popover>
      ) : null}
    </>
  );
}

/** 输入一个名字：新建、改名。 */
export function PromptDialog({
  open,
  title,
  initial = "",
  confirm,
  onSubmit,
  onClose,
}: {
  open: boolean;
  title: string;
  initial?: string;
  confirm: string;
  onSubmit: (name: string) => void;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [name, setName] = useState(initial);
  // 收起时标题与按钮文字保持打开时的样子，不随调用方清空而变
  const shownTitle = useLatest(open ? title : null) ?? title;
  const shownConfirm = useLatest(open ? confirm : null) ?? confirm;
  useEffect(() => {
    if (open) setName(initial);
  }, [open, initial]);
  const submit = () => {
    const v = name.trim();
    if (!v) return;
    onSubmit(v);
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} width={380} label={shownTitle}>
      <form
        className="p-5"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="text-[15px] font-semibold">{shownTitle}</div>
        {/* design-allow: 统一输入弹窗组件的内部输入框。 */}
        <input
          autoFocus
          aria-label={shownTitle}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onFocus={(e) => e.currentTarget.select()}
          className="mt-4 w-full h-9 px-3 rounded-[var(--rs)] border-0 bg-transparent text-[13px] text-[var(--ink)] shadow-[inset_0_0_0_1px_var(--line)] outline-none focus:shadow-[inset_0_0_0_1px_var(--focus-line)] selectable"
        />
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-8 px-3.5 rounded-[var(--rs)] border-0 bg-transparent cursor-pointer text-[13px] text-[var(--ink-muted)] hover:bg-[color-mix(in_srgb,var(--ink)_6%,transparent)]">
            {t("ui.common.cancel")}
          </button>
          <button type="submit" disabled={!name.trim()} className="h-8 px-3.5 rounded-[var(--rs)] border-0 cursor-pointer text-[13px] bg-[var(--accent-fill)] text-[var(--accent-ink)] disabled:opacity-40 disabled:cursor-default">
            {shownConfirm}
          </button>
        </div>
      </form>
    </Modal>
  );
}
