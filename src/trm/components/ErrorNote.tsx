/**
 * 一行报错。正文只留真正有用的那一行（长篇报错取最后一行异常，普通多行取第一行），
 * 其余收进「详情」；「复制完整错误」一按就有，一个字都不少。配得上动作的，多给一个按钮。
 */
import { useState } from "react";
import { useI18n } from "../i18n";
import { copyText } from "../lib/clipboard";
import { IconBtn } from "./display";
import { Collapse } from "./motion";
import { Modal, useLatest } from "./overlay";
import { Btn } from "./ui";

/** 把一长段报错拆成「正文 + 详情」。 */
export function splitErrorText(text: string): { head: string; detail: string; hasMore: boolean } {
  const raw = text || "";
  const lines = raw.split("\n").map((l) => l.trimEnd()).filter((l) => l.trim().length > 0);
  if (!lines.length) return { head: raw, detail: "", hasMore: false };
  const looksTrace = /^traceback\b/i.test(lines[0].trim()) || lines.some((l) => /^\s*(File\s+".+"|at\s+\S+\s+\()/.test(l));
  if (looksTrace) {
    let last = lines[lines.length - 1].trim();
    for (let i = lines.length - 1; i >= 0; i--) {
      const ln = lines[i].trim();
      if (ln.startsWith("File ") || ln.startsWith("at ") || /^traceback\b/i.test(ln)) continue;
      last = ln;
      break;
    }
    return { head: last, detail: raw, hasMore: true };
  }
  return { head: lines[0], detail: lines.slice(1).join("\n"), hasMore: lines.length > 1 };
}

/** 报错里的一个动作按钮。`run` 返回 Promise 时，失败会在原位说明，不会按了没反应。 */
export type ErrorNoteAction = { label: string; run: () => void | Promise<unknown> };

/**
 * 已经诊断过的报错：发生了什么、为什么、怎么做。文案由产品解析好再传进来，
 * 组件只管排版和按钮，不认识任何训练、显卡或网络规则。
 */
export type ErrorNoteContent = {
  /** 哪一步没有完成。 */
  title: string;
  /** 原因；判断不了时不传。 */
  cause?: string;
  /** 编号步骤，按顺序做。 */
  steps?: string[];
  /** 原始报错，进「详情」。 */
  detail?: string;
  /** 「复制完整错误」复制的内容；缺省复制标题、原因、步骤和详情。 */
  copy?: string;
};

export type ErrorDetail = {
  /** 未诊断的原始报错。传了 `content` 时忽略。 */
  text?: string;
  action?: ErrorNoteAction | null;
  content?: ErrorNoteContent | null;
  /** 一键动作，第一个是主按钮。 */
  actions?: ErrorNoteAction[];
};

export function ErrorNote({
  text = "",
  action,
  content,
  actions,
  hideTitle = false,
  className = "mt-3",
}: ErrorDetail & {
  /** 标题已由外层弹窗标题栏显示时隐藏首行，避免同一句话出现两处。 */
  hideTitle?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(-1);
  const [failed, setFailed] = useState(false);
  if (!content && !text) return null;

  const legacy = content ? null : splitErrorText(text);
  const head = content ? content.title : legacy!.head;
  const detail = content ? content.detail ?? "" : legacy!.detail;
  const hasMore = content ? Boolean(content.detail) : legacy!.hasMore;
  const steps = content?.steps?.filter(Boolean) ?? [];
  const list = [...(actions ?? []), ...(action ? [action] : [])];
  const full = content
    ? content.copy ??
      [content.title, content.cause, ...steps.map((s, i) => `${i + 1}. ${s}`), content.detail]
        .filter(Boolean)
        .join("\n")
    : text;

  const run = (a: ErrorNoteAction, i: number) => {
    setFailed(false);
    let r: void | Promise<unknown>;
    try {
      r = a.run();
    } catch {
      setFailed(true);
      return;
    }
    if (r && typeof (r as Promise<unknown>).then === "function") {
      setBusy(i);
      (r as Promise<unknown>).then(
        () => setBusy(-1),
        () => {
          setBusy(-1);
          setFailed(true);
        },
      );
    }
  };

  const hasBody = Boolean(content?.cause || steps.length);

  return (
    <div className={className} role="alert">
      {hideTitle ? null : (
        <p className="m-0 text-[12.5px] text-[var(--danger-text)] break-words leading-relaxed select-text">{head}</p>
      )}
      {content?.cause ? (
        <p className={`m-0 ${hideTitle ? "" : "mt-1"} text-[12.5px] text-[var(--ink-muted)] break-words leading-relaxed select-text`}>{content.cause}</p>
      ) : null}
      {steps.length ? (
        <>
          <p className={`m-0 ${hideTitle && !content?.cause ? "" : "mt-2"} text-[12.5px] text-[var(--ink-muted)] leading-relaxed`}>{t("ui.errorNote.steps")}</p>
          <ol className="m-0 mt-1 pl-5 list-decimal text-[12.5px] text-[var(--ink-muted)] leading-relaxed select-text">
            {steps.map((s, i) => (
              <li key={i} className="break-words">{s}</li>
            ))}
          </ol>
        </>
      ) : null}
      <div className={`${hideTitle ? (hasBody ? "mt-4" : "mt-3") : "mt-2"} flex items-center gap-2 flex-wrap`}>
        {list.map((a, i) => (
          <Btn key={a.label} primary={i === 0} busy={busy === i} disabled={busy >= 0} onClick={() => run(a, i)}>
            {a.label}
          </Btn>
        ))}
        {hasMore ? <Btn onClick={() => setOpen(!open)}>{t(open ? "ui.errorNote.hide" : "ui.errorNote.show")}</Btn> : null}
        <Btn
          onClick={() =>
            void copyText(full).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1600);
            })
          }
        >
          {t(copied ? "ui.errorNote.copied" : "ui.errorNote.copy")}
        </Btn>
      </div>
      <Collapse open={failed}>
        <p className="m-0 pt-2 text-[12.5px] text-[var(--ink-muted)] leading-relaxed">{t("ui.errorNote.actionFailed")}</p>
      </Collapse>
      {hasMore && detail ? (
        <Collapse open={open}>
          <pre className="m-0 mt-2 max-h-[220px] overflow-auto rounded-[var(--rs)] bg-[color-mix(in_srgb,var(--ink)_4%,transparent)] p-3 text-[11.5px] leading-relaxed text-[var(--ink-muted)] whitespace-pre-wrap select-text">{detail}</pre>
        </Collapse>
      ) : null}
    </div>
  );
}

export type ErrorDialogProps = ErrorDetail & {
  open: boolean;
  onClose: () => void;
  /** 弹窗标题；缺省取报错首行。 */
  title?: string;
  width?: number;
};

/**
 * 报错弹窗：用 Modal 承接完整的 ErrorNote（原因、步骤、动作、详情、复制）。
 * 用于阻断当前任务的错误，也用于右上角常驻错误通知点开后的详情查看。
 */
export function ErrorDialog({
  open,
  onClose,
  title,
  text = "",
  action,
  content,
  actions,
  width = 500,
}: ErrorDialogProps) {
  const { t } = useI18n();
  const active = open && Boolean(content || text);
  const shown = useLatest(active ? { title, text, action, content, actions } : null);
  const heading = shown
    ? shown.title ?? (shown.content ? shown.content.title : splitErrorText(shown.text ?? "").head)
    : "";
  const hideTitle = Boolean(shown && !shown.title);
  const bodyKey = shown
    ? `${shown.title ?? ""}\n${shown.content?.title ?? ""}\n${shown.content?.detail ?? ""}\n${shown.text ?? ""}`
    : "";
  return (
    <Modal open={active} onClose={onClose} width={width} label={heading || t("ui.error.title")}>
      {shown ? (
        <div className="p-6" inert={!active}>
          <div className="flex items-start justify-between gap-3">
            <h2 className="m-0 text-[16px] font-semibold leading-snug text-[var(--danger-text)] break-words select-text">
              {heading}
            </h2>
            <span className="-mt-1 -mr-1.5 flex-none">
              <IconBtn icon="close" label={t("ui.common.close")} onClick={onClose} />
            </span>
          </div>
          <ErrorNote
            key={bodyKey}
            text={shown.text}
            action={shown.action}
            content={shown.content}
            actions={shown.actions}
            hideTitle={hideTitle}
            className="mt-2"
          />
        </div>
      ) : null}
    </Modal>
  );
}
