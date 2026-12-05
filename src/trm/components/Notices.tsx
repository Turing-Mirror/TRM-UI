/**
 * 右上角的消息，照 macOS 的通知来：从右边拉进来，关掉时向右收回，
 * 下面的往上补位。两种：
 *
 * - 提示（tip）只有一句话，几秒后自己收回，没有关闭按钮；
 * - 通知（notice）一直留着，指到时左上角露出一个半压在卡片上的圆形关闭按钮，
 *   点卡片执行它的 onOpen 并收起。两条以上时可以一次全部清除。
 *
 * 用法：外层包一个 NoticeProvider，页面里 useNotify() 发消息，
 * 在根部放一个 <Notices top={…} /> 画出来。
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useI18n } from "../i18n";
import { ErrorDialog, splitErrorText, type ErrorNoteAction, type ErrorNoteContent } from "./ErrorNote";
import { Icon, isIconName } from "./Icon";

/** 提示停留多久，毫秒。 */
const TIP_MS = 2800;
/** 收回动画的总时长：滑出 0.36s，再合上占位 0.26s，与 index.css 里 .notice-out、.notice-row-out 一致。 */
export const NOTICE_OUT_MS = 620;

export type Notice = {
  id: string;
  /** 可选去重键：相同 key 的常驻通知原地替换，不叠出多条。 */
  key?: string;
  kind: "tip" | "notice";
  title: string;
  text?: string;
  /** 图标名，见 Icon。 */
  icon?: string;
  /** 点开时做什么。 */
  onOpen?: () => void;
  at: number;
  /** 正在收回，动画放完后从列表里去掉。 */
  leaving?: boolean;
};

export type NoticeInput = Omit<Notice, "id" | "kind" | "at" | "leaving">;

export type NoticeErrorInput = {
  /** 可选去重键：相同 key 的新报错原地替换现有通知。 */
  key?: string;
  /** 通知标题；缺省取报错首行（content.title 或 error 首行）。 */
  title?: string;
  /** 通知副文；缺省取 content.cause。 */
  summary?: string;
  /** 图标名，默认 "alert"。 */
  icon?: string;
  /** 详情弹窗标题；缺省沿用 ErrorNote 自身标题。 */
  dialogTitle?: string;
  /** 详情弹窗宽度。 */
  width?: number;
  /** 已诊断的报错内容，点开通知后在弹窗中显示完整的 ErrorNote。 */
  content?: ErrorNoteContent | null;
  /** 未诊断的原始报错文本（传了 content 时忽略）。 */
  error?: string;
  /** 单个操作按钮，对应 ErrorNote 的 action。 */
  action?: ErrorNoteAction | null;
  /** 操作按钮列表，第一个为主按钮，对应 ErrorNote 的 actions。 */
  actions?: ErrorNoteAction[];
};

type ErrorModalState = {
  title?: string;
  text?: string;
  content?: ErrorNoteContent | null;
  action?: ErrorNoteAction | null;
  actions?: ErrorNoteAction[];
  width?: number;
};

type Api = {
  /** 一句提示，自己会消失。 */
  tip: (title: string) => void;
  /** 一条通知，留着直到用户处理。返回它的 id。 */
  notice: (n: NoticeInput) => string;
  /** 一条常驻错误通知，点开后在弹窗中显示完整的 ErrorNote 详情。返回它的 id。 */
  error: (n: NoticeErrorInput) => string;
  /** 关闭由错误通知打开的详情弹窗。 */
  closeError: () => void;
  dismiss: (id: string) => void;
  clear: () => void;
};

const ListCtx = createContext<Notice[]>([]);
const ErrorCtx = createContext<ErrorModalState | null>(null);
const ApiCtx = createContext<Api | null>(null);

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Notice[]>([]);
  const listRef = useRef<Notice[]>([]);
  const [errorModal, setErrorModal] = useState<ErrorModalState | null>(null);
  const seq = useRef(0);

  const commit = useCallback((next: Notice[]) => {
    listRef.current = next;
    setList(next);
  }, []);

  // 先标为收回，放完动画再去掉
  const dismiss = useCallback(
    (id: string) => {
      const target = listRef.current.find((n) => n.id === id);
      if (!target || target.leaving) return;
      commit(listRef.current.map((n) => (n.id === id ? { ...n, leaving: true } : n)));
      window.setTimeout(() => commit(listRef.current.filter((n) => n.id !== id)), NOTICE_OUT_MS);
    },
    [commit],
  );
  const push = useCallback(
    (n: Omit<Notice, "id" | "at">) => {
      const current = listRef.current;
      if (n.kind === "notice") {
        if (n.key) {
          const idx = current.findIndex((item) => !item.leaving && item.kind === "notice" && item.key === n.key);
          if (idx !== -1) {
            const existing = current[idx];
            const next = current.slice();
            next[idx] = { ...n, id: existing.id, at: Date.now() };
            commit(next);
            return existing.id;
          }
        } else {
          const dup = current.find(
            (item) =>
              !item.leaving &&
              item.kind === "notice" &&
              item.title === n.title &&
              (item.text ?? "") === (n.text ?? ""),
          );
          if (dup) return dup.id;
        }
      }
      const id = `notice-${++seq.current}`;
      commit([{ ...n, id, at: Date.now() }, ...current]);
      return id;
    },
    [commit],
  );
  const closeError = useCallback(() => setErrorModal(null), []);
  const api = useMemo<Api>(
    () => ({
      tip: (title) => {
        const id = push({ kind: "tip", title });
        window.setTimeout(() => dismiss(id), TIP_MS);
      },
      notice: (n) => push({ ...n, kind: "notice" }),
      error: (n) => {
        const fallbackTitle = n.content ? n.content.title : splitErrorText(n.error ?? "").head;
        const title = n.title ?? fallbackTitle;
        const summary = n.summary ?? n.content?.cause;
        const content = n.content ?? (n.error ? undefined : title ? { title } : undefined);
        const dialogTitle = n.dialogTitle ?? (!n.content && n.error ? n.title : undefined);
        return push({
          key: n.key,
          kind: "notice",
          title,
          text: summary,
          icon: n.icon ?? "alert",
          onOpen: () => {
            setErrorModal({
              title: dialogTitle,
              text: n.error,
              content,
              action: n.action,
              actions: n.actions,
              width: n.width,
            });
          },
        });
      },
      closeError,
      dismiss,
      clear: () => {
        const ids = new Set(listRef.current.map((n) => n.id));
        if (!ids.size) return;
        commit(listRef.current.map((n) => ({ ...n, leaving: true })));
        window.setTimeout(() => commit(listRef.current.filter((n) => !ids.has(n.id))), NOTICE_OUT_MS);
      },
    }),
    [push, dismiss, closeError, commit],
  );
  return (
    <ApiCtx.Provider value={api}>
      <ListCtx.Provider value={list}>
        <ErrorCtx.Provider value={errorModal}>{children}</ErrorCtx.Provider>
      </ListCtx.Provider>
    </ApiCtx.Provider>
  );
}

/** 发消息。引用固定，只发消息的组件不会因为消息列表变化而重绘。 */
export function useNotify(): Api {
  const v = useContext(ApiCtx);
  if (!v) throw new Error("useNotify 必须在 NoticeProvider 里用");
  return v;
}

/** 画出消息。top 是离窗口顶部的距离，通常是标题栏高度再加一点空隙。 */
export function Notices({ top = 62 }: { top?: number }) {
  const { t } = useI18n();
  const list = useContext(ListCtx);
  const errorModal = useContext(ErrorCtx);
  const { dismiss, clear, closeError } = useNotify();
  const [, tick] = useState(0);
  const lasting = list.filter((n) => n.kind === "notice" && !n.leaving).length;

  // 「刚刚」「10:32」随时间变
  useEffect(() => {
    if (!list.length) return;
    const id = window.setInterval(() => tick((x) => x + 1), 30_000);
    return () => window.clearInterval(id);
  }, [list.length]);

  return (
    <>
      {list.length ? (
        // 整块区域不接鼠标，只有卡片本身接：卡片之间的空隙与下方的空白不挡住后面的页面
        <div className="group/stack fixed right-4 z-[300] w-[344px] max-w-[calc(100vw-32px)] flex flex-col pointer-events-none" style={{ top }} aria-live="polite">
          {list.map((n) => (
            <Row key={n.id} n={n} onClose={() => dismiss(n.id)} />
          ))}
          {lasting > 1 ? (
            <div className="flex justify-end pt-1 opacity-0 group-hover/stack:opacity-100 transition-opacity pointer-events-auto">
              <button type="button" onClick={clear} className="h-7 px-3 rounded-full border-0 cursor-pointer text-[12.5px] text-[var(--ink-muted)] hover:text-[var(--ink)] bg-[var(--surface)] shadow-[var(--pop-shadow)]">
                {t("ui.notice.clearAll")}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      <ErrorDialog
        open={Boolean(errorModal)}
        onClose={closeError}
        title={errorModal?.title}
        text={errorModal?.text}
        content={errorModal?.content}
        action={errorModal?.action}
        actions={errorModal?.actions}
        width={errorModal?.width}
      />
    </>
  );
}

function Row({ n, onClose }: { n: Notice; onClose: () => void }) {
  const { t, locale } = useI18n();
  const tip = n.kind === "tip";
  const icon = n.icon && isIconName(n.icon) ? n.icon : null;
  const fresh = Date.now() - n.at < 60_000;
  const clock = new Date(n.at).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

  const open = () => {
    if (tip) return;
    n.onOpen?.();
    onClose();
  };

  return (
    // 外层管占位的高度：进来时展开、收回时合上，下面的消息跟着平滑补位
    <div className={`notice-row ${n.leaving ? "notice-row-out" : ""}`}>
      <div className="min-h-0">
        <div className="pb-2.5">
          <div
            role={tip ? "status" : "button"}
            tabIndex={tip ? undefined : 0}
            onClick={open}
            onKeyDown={(e) => {
              // 只认卡片自己：在关闭按钮上按回车是关闭，不能冒到卡片上把它打开
              if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
              e.preventDefault();
              open();
            }}
            className={`group relative notice-card pointer-events-auto ${n.leaving ? "notice-out pointer-events-none" : "notice-in"} ${tip ? "" : "cursor-pointer"}`}
          >
            <div className={`flex items-start gap-3 rounded-[var(--r)] bg-[var(--surface)] shadow-[var(--pop-shadow)] ${tip ? "px-3.5 py-3" : "p-3.5"}`}>
              {icon ? (
                <span className="w-8 h-8 flex-none grid place-items-center rounded-[var(--rs)] bg-[color-mix(in_srgb,var(--ink)_6%,transparent)] text-[var(--ink-muted)]">
                  <Icon name={icon} size={16} />
                </span>
              ) : null}
              <div className={`min-w-0 flex-1 ${icon ? "" : "pl-0.5"}`}>
                <div className="flex items-baseline gap-2">
                  <span className={`min-w-0 flex-1 text-[13px] leading-snug ${tip ? "text-[var(--ink)]" : "font-medium text-[var(--ink)] break-words"}`}>{n.title}</span>
                  {tip ? null : <span className="flex-none text-[11.5px] text-[var(--meta)]">{fresh ? t("ui.notice.now") : clock}</span>}
                </div>
                {n.text ? <div className="mt-0.5 text-[12.5px] text-[var(--ink-muted)] leading-snug">{n.text}</div> : null}
              </div>
            </div>
            {tip ? null : (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
                aria-label={t("ui.common.close")}
                className="absolute -left-[9px] -top-[9px] w-[22px] h-[22px] grid place-items-center rounded-full border-0 cursor-pointer bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] shadow-[0_1px_4px_rgba(20,30,45,0.18),0_0_0_0.5px_var(--hairline)] opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 focus-visible:opacity-100 transition-[opacity,scale] duration-200"
              >
                <Icon name="close" size={11} stroke={2.2} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
