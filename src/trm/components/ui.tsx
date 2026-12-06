import { useState, type MouseEvent, type ReactNode } from "react";
import { HelpMark } from "./Tooltip";
import { Icon } from "./Icon";
import { useI18n } from "../i18n";
import { Collapse } from "./motion";
import { useDelayedBusy } from "./useDelayedBusy";

/** 可折叠一节的收起状态，按 key 记在本机，下次打开保持。 */
function useCollapsed(key?: string): [boolean, () => void] {
  const storeKey = key ? `trm.collapsed.${key}` : "";
  const [collapsed, setCollapsed] = useState(() => {
    if (!storeKey) return false;
    try { return localStorage.getItem(storeKey) === "1"; } catch { return false; }
  });
  const toggle = () => setCollapsed((v) => {
    try { localStorage.setItem(storeKey, v ? "0" : "1"); } catch { /* 存不了就只在本次生效 */ }
    return !v;
  });
  return [collapsed, toggle];
}

/** 页面内容的左右留白。窄窗口下逐档收窄，不是一刀切。 */
export function PagePad({
  children,
  fill = false,
  width = "full",
}: {
  children: ReactNode;
  width?: "full" | "wide" | "read";
  /**
   * 整页不随内容滚动的布局（音频页）：撑满所在面板，内部各区块自己滚动。
   * 同时挂成 inline-size 容器，页内尺寸可以用 cqw 随可用宽度收缩。
   */
  fill?: boolean;
}) {
  return (
    // h-full 而不是 min-h-full：min-h 只保证至少那么高，grid 长列表照样把整页
    // 撑高，「各栏内部滚动」就失效了；h-full 把可用高度卡死成面板高度。
    // 撑满模式不留底边距：页面最下面那一栏直接贴着 Dock。
    <div className={`trm-page-${width} px-[30px] max-[1020px]:px-[22px] max-[720px]:px-4 ${fill ? "h-full flex flex-col [container-type:inline-size]" : "pb-[34px] max-[1020px]:pb-[30px] max-[720px]:pb-[26px]"}`}>
      {children}
    </div>
  );
}

/** 页头：大标题 + 一行灰色副标题 + 右侧动作区。 */
export function PageHead({
  title,
  sub,
  actions,
  back,
  lead,
}: {
  title: string;
  sub?: string;
  actions?: ReactNode;
  /** 标题前的小图，例如作者头像。 */
  lead?: ReactNode;
  /** 给出时标题前多一个返回箭头，用于从页内的下一层回到上一层。 */
  back?: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="pt-[var(--page-head-top,8px)] pb-1.5 flex items-end justify-between gap-4 flex-wrap">
      <div>
        <h2 className="text-[25px] font-semibold tracking-tight m-0 max-[860px]:text-[22px] flex items-center gap-1.5">
          {back ? (
            <button
              type="button"
              onClick={back}
              aria-label={t("ui.common.back")}
              title={t("ui.common.back")}
              className="-ml-2 w-9 h-9 flex-none grid place-items-center rounded-[var(--rs)] border-0 bg-transparent cursor-pointer text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
            >
              <Icon name="back" size={20} />
            </button>
          ) : null}
          {lead}
          {title}
        </h2>
        {sub ? (
          <div className="text-[12.5px] text-[var(--meta)] mt-1.5">{sub}</div>
        ) : null}
      </div>
      {actions ? (
        <div className="flex items-center gap-2 flex-wrap">{actions}</div>
      ) : null}
    </div>
  );
}

/** 一节内容：小标题 +（可选）问号、备注、右侧动作。 */
export function Block({
  title,
  titleTip,
  note,
  extra,
  action,
  actionClassName = "ml-auto inline-flex items-center gap-2 flex-wrap",
  children,
  className = "",
  id,
  collapsible,
}: {
  title?: string;
  /** Persist a collapsible section under this stable product key. */
  collapsible?: string;
  /** 标题后面的小问号。 */
  titleTip?: string;
  note?: string;
  /** 紧跟在标题和计数后面的控件，比如这一块的搜索框。 */
  extra?: ReactNode;
  action?: ReactNode;
  actionClassName?: string;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const [collapsed, toggle] = useCollapsed(collapsible);
  return (
    <section id={id} className={`mt-[30px] ${className}`}>
      {(title || note || extra || action) && (
        // items-center（不是 baseline）：标题旁的小问号是 17px 的圆，按基线
        // 对齐会整颗往下掉一截，看起来比标题低半个字。
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          {title ? (
            <h3 className="text-[15px] font-semibold m-0 inline-flex items-center gap-1.5 leading-none">
              {collapsible ? (
                <button type="button" onClick={toggle} aria-expanded={!collapsed} className="inline-flex items-center gap-1 bg-transparent border-0 p-0 font-semibold text-inherit cursor-pointer">
                  <Icon name="chevron" size={13} className={`text-[var(--meta)] transition-transform ${collapsed ? "" : "rotate-90"}`} />
                  <span className="leading-normal">{title}</span>
                </button>
              ) : (
                <span className="leading-normal">{title}</span>
              )}
              {titleTip ? <HelpMark title={titleTip} /> : null}
            </h3>
          ) : null}
          {note ? (
            <span className="text-xs text-[var(--meta)] leading-none">{note}</span>
          ) : null}
          {extra}
          {action ? (
            // 动作区可能塞多枚按钮（如资源包页的恢复默认/导出/导入），
            // span 里裸排会贴在一起，统一给横向间距。
            <span className={actionClassName}>
              {action}
            </span>
          ) : null}
        </div>
      )}
      {collapsed ? null : children}
    </section>
  );
}

/** 把若干行圈成「一组」的浅色底块。相邻的设置项靠它表示归属关系。 */
export function Group({ children }: { children: ReactNode }) {
  return (
    <div className="bg-[var(--group)] rounded-[var(--r)] px-5 py-2">{children}</div>
  );
}

function btnLookClass(primary: boolean, text: boolean, danger: boolean, on: boolean) {
  if (primary) {
    return danger
      ? "bg-[var(--danger-fill)] text-[var(--accent-ink)] font-semibold shadow-none enabled:hover:brightness-95"
      : "bg-[var(--accent-fill)] text-[var(--accent-ink)] font-semibold shadow-none enabled:hover:brightness-95";
  }
  if (text) {
    return danger
      ? "bg-transparent text-[var(--danger-text)] shadow-none enabled:hover:bg-[color-mix(in_srgb,var(--danger)_8%,transparent)]"
      : "bg-transparent text-[var(--ink-muted)] shadow-none enabled:hover:text-[var(--ink)] enabled:hover:bg-[color-mix(in_srgb,var(--ink)_4%,transparent)]";
  }
  if (danger) {
    return "bg-transparent text-[var(--danger-text)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--danger)_42%,transparent)] enabled:hover:bg-[color-mix(in_srgb,var(--danger)_8%,transparent)]";
  }
  if (on) {
    return "bg-transparent text-[var(--accent-text)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_42%,transparent)]";
  }
  return "bg-transparent text-[var(--ink-muted)] shadow-[inset_0_0_0_1px_var(--line)] enabled:hover:text-[var(--ink)] enabled:hover:bg-[color-mix(in_srgb,var(--ink)_4%,transparent)]";
}

export function Btn({
  children,
  primary = false,
  text = false,
  danger = false,
  on = false,
  uw = false,
  disabled = false,
  busy = false,
  dimDisabled = true,
  noWrap = true,
  onClick,
  className = "",
  ariaLabel,
}: {
  children: ReactNode;
  /** 主按钮：实心强调色。一屏最多一个。 */
  primary?: boolean;
  /** 文字按钮：无描边与底色，用于次要和重复出现的操作。 */
  text?: boolean;
  /** 危险操作：用于删除和卸载。 */
  danger?: boolean;
  /** 已选中态：描边 + 强调色文字。 */
  on?: boolean;
  /** 等宽。用于「使用 / 使用中」这种切换后字数会变的按钮，避免按一下宽度跳一下。 */
  uw?: boolean;
  disabled?: boolean;
  /**
   * Requests block repeated clicks immediately. Only noticeable waits show a spinner;
   * keep the idle label's layout so quick requests neither flash nor resize the button.
   */
  busy?: boolean;
  dimDisabled?: boolean;
  noWrap?: boolean;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  /** 按钮上只有图形没有字时（比如「⋯」）必须给，否则读屏读不出这是什么。 */
  ariaLabel?: string;
}) {
  const showBusy = useDelayedBusy(busy);
  const [idleLabel, setIdleLabel] = useState(children);
  if (!busy && idleLabel !== children) setIdleLabel(children);
  return (
    <button
      type="button"
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      aria-label={ariaLabel}
      onClick={onClick}
      className={[
        "relative text-[12.5px] border-0 rounded-[var(--rs)] cursor-pointer",
        noWrap ? "whitespace-nowrap" : "",
        "transition-[transform,background,color,box-shadow] duration-200 ease-[var(--ease)]",
        // 交互态一律写 enabled: 不写 disabled: 反向覆盖：前者在禁用下根本不匹配，
        // 后者要跟 Tailwind 的变体排序赌先后，赌输就是禁用按钮按下照样缩放。
        "enabled:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-2",
        // design-allow: 无物理边框按钮按内边距凑 1px 描边高度与宽度对齐。
        uw ? "min-w-[74px] text-center px-0 py-1.5" : "px-[13px] py-1.5",
        btnLookClass(primary, text, danger, on),
        disabled || busy ? "disabled:cursor-default" : "",
        disabled && !busy && dimDisabled ? "disabled:opacity-40" : "",
        className,
      ].join(" ")}
    >
      <span style={{ opacity: showBusy ? 0 : undefined }}>{busy ? idleLabel : children}</span>
      {showBusy ? <span aria-hidden className="trm-btn-busy"><span className="trm-busy-spinner" /></span> : null}
    </button>
  );
}

/** 列表里的一行。可展开时，正文画在行下面。 */
export function ListItem({
  title,
  titleTip,
  desc,
  meta,
  right,
  rightInteractive = true,
  collapseMs,
  children,
  clickable = false,
  expanded,
  onClick,
}: {
  title?: string;
  /** 标题后面的小问号。专有名词的解释统一从 lib/glossary 取。 */
  titleTip?: string;
  desc?: string;
  meta?: string;
  right?: ReactNode;
  /** 仅含文字的右侧内容可设为 false，整行使用原生按钮。 */
  rightInteractive?: boolean;
  collapseMs?: number;
  /** Body revealed under the row; only rendered when `expanded`. */
  children?: ReactNode;
  clickable?: boolean;
  expanded?: boolean;
  onClick?: () => void;
}) {
  // `clickable` used to be styling only — rows could look interactive and be
  // completely inert, which is what the four 「展开」 rows on the help page were.
  const act = onClick;
  const isBtn = Boolean(act);
  const rowClass = [
    "flex items-center gap-3.5 py-3.5 rounded-[var(--rs)]",
    clickable || isBtn
      ? "cursor-pointer -mx-3.5 px-3.5 hover:bg-[color-mix(in_srgb,var(--ink)_4%,transparent)] transition-colors"
      : "",
    isBtn
      ? "focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-[-2px]"
      : "",
  ].join(" ");
  // Use spans inside the native button: a button cannot contain divs, and the
  // previous role=button wrapper also made keyboard support needlessly manual.
  const content = (
    <>
      <span className="min-w-0">
        {meta ? (
          <span className="block text-[11.5px] text-[var(--meta)] mb-0.5">{meta}</span>
        ) : null}
        {title ? (
          <span className="inline-flex items-center gap-1.5 text-sm leading-snug">
            <span>{title}</span>
            {titleTip ? <HelpMark title={titleTip} /> : null}
          </span>
        ) : null}
        {desc ? (
          <span className="block text-[12.5px] text-[var(--help)] mt-0.5 leading-relaxed">
            {desc}
          </span>
        ) : null}
      </span>
      {right ? (
        <span className="ml-auto flex-none flex items-center gap-2"
          onClick={rightInteractive ? (e) => e.stopPropagation() : undefined}
        >{right}</span>
      ) : null}
    </>
  );
  // The current expandable rows have text-only right content. Keep the
  // fallback for a future clickable row with a tooltip, where nesting the
  // HelpMark button inside another button would be invalid HTML.
  const nativeButton = isBtn && !titleTip && (!right || !rightInteractive);
  const body = nativeButton ? (
    <button
      type="button"
      aria-expanded={expanded !== undefined ? expanded : undefined}
      onClick={act}
      className={[rowClass, "w-[calc(100%+1.75rem)] appearance-none border-0 bg-transparent text-left font-[inherit] text-[inherit]"].join(" ")}
    >
      {content}
    </button>
  ) : (
    <div
      role={isBtn ? "button" : undefined}
      tabIndex={isBtn ? 0 : undefined}
      aria-expanded={isBtn && expanded !== undefined ? expanded : undefined}
      onClick={act}
      onKeyDown={
        isBtn
          ? (e) => {
              if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                act?.();
              }
            }
          : undefined
      }
      className={rowClass}
    >
      {content}
    </div>
  );
  if (!children) return body;
  return (
    <div>
      {body}
      {/* 正文和标题行之间要留出气口。原来是 -mt-1，正文顶边正好压在标题行
          悬停灰底的底边上 —— 鼠标停在标题上时，灰块下沿和文字挨成一条，
          看着像文字被切了一刀。 */}
      <Collapse open={Boolean(expanded)} ms={collapseMs}>
        {/* 别再往这儿加 `max-w-[NNch]`：`ch` 是「0」字形的宽度（12.5px 字号下
            实测 6.95px），只有一个汉字（12.5px）的一半。按拉丁文校准的 74ch
            折成中文就只剩 41 字、约容器宽度的 47%，一行话没走到一半就断了。
            DonateNote 早前是同一个毛病，改成 w-full min-w-0 治好的，这里跟它对齐。 */}
        <div className="pt-2 pb-4 text-[12.5px] text-[var(--ink-muted)] leading-relaxed whitespace-pre-line w-full min-w-0">
          {children}
        </div>
      </Collapse>
    </div>
  );
}

export type AccordionItem = {
  id: string;
  title: string;
  desc?: string;
  content: ReactNode;
};

/** Shared grouped accordion rows used by the help sections. */
export function AccordionGroup({
  items,
  openId,
  onToggle,
  openLabel,
  closedLabel,
  highlight,
}: {
  items: readonly AccordionItem[];
  openId: string;
  onToggle: (id: string) => void;
  openLabel: ReactNode;
  closedLabel: ReactNode;
  /** 从别处深链跳进来时描边提示的那一条（按 id 匹配），让人一眼看到落在哪。 */
  highlight?: string;
}) {
  return (
    <Group>
      {items.map((item) => {
        const expanded = openId === item.id;
        return (
          <div
            key={item.id}
            className={highlight === item.id ? "rounded-[var(--rs)] shadow-[inset_0_0_0_2px_var(--accent)]" : undefined}
          >
            <ListItem
              title={item.title}
              desc={item.desc}
              expanded={expanded}
              onClick={() => onToggle(item.id)}
              rightInteractive={false}
              right={
                <span className="text-[13px] text-[var(--ink-muted)]">
                  {expanded ? openLabel : closedLabel}
                </span>
              }
            >
              {item.content}
            </ListItem>
          </div>
        );
      })}
    </Group>
  );
}

export { HelpMark };

/**
 * 提醒：一枚橙色的三角图标加一行字，不铺底色。
 * 需要用户处理的附一个按钮，放在行尾。
 */
export function Warn({
  children,
  action,
  className = "",
}: {
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={`flex items-start gap-2 text-[12.5px] leading-relaxed text-[var(--ink-muted)] ${className}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 16 16"
        // design-allow: 14px 图标在 12.5px leading-relaxed 首行内的垂直居中微调。
        className="w-[14px] h-[14px] flex-none mt-[3px] text-[var(--notify)]"
      >
        <path
          d="M8 1.9 14.6 13.4a.7.7 0 0 1-.6 1H2a.7.7 0 0 1-.6-1L8 1.9Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M8 6.2v3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="8" cy="11.9" r=".85" fill="currentColor" />
      </svg>
      <div className="min-w-0 flex-1">{children}</div>
      {action ? <div className="flex-none -my-1">{action}</div> : null}
    </div>
  );
}
