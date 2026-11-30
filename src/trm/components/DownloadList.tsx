import { useI18n } from "../i18n";
import { DockableModal, type OrbAttention } from "./DownloadOrb";
import { TransferProgress } from "./TransferProgress";
import { Btn } from "./ui";

export type DownloadListStatus = "queued" | "run" | "cancelling" | "done" | "error" | "cancelled";

export type DownloadListItem = {
  id: string;
  title: string;
  status: DownloadListStatus;
  /** 0–100；未知时省略，进度条显示为进行中。 */
  percent?: number;
  /** 进行中的进度说明或失败原因。 */
  message?: string;
  speed?: string;
};

export type DownloadListProps = {
  /** 有任务（进行中或已结束未清除）时为 true。 */
  open: boolean;
  items: DownloadListItem[];
  minimized: boolean;
  onMinimizedChange: (minimized: boolean) => void;
  onCancel?: (id: string) => void;
  onDismiss?: (id: string) => void;
  onClearFinished?: () => void;
  /** 打开完整的下载页面。 */
  onOpenPage?: () => void;
  openPageLabel?: string;
  contained?: boolean;
  z?: number;
  slot?: number;
  /** 小球离底边的距离，底部有控制条时调大。 */
  bottom?: number;
};

const FINISHED: DownloadListStatus[] = ["done", "error", "cancelled"];

function active(item: DownloadListItem): boolean {
  return !FINISHED.includes(item.status);
}

/**
 * 下载列表：有下载时停在角落的进度小球，点开是全部任务的列表。
 *
 * 每项独立显示进度，进行中的可以单独取消，结束的可以单独移除。小球的进度取
 * 进行中任务的平均值；全部结束且有失败时亮红点。
 */
export function DownloadList({
  open,
  items,
  minimized,
  onMinimizedChange,
  onCancel,
  onDismiss,
  onClearFinished,
  onOpenPage,
  openPageLabel,
  contained = true,
  z = 50,
  slot = 0,
  bottom,
}: DownloadListProps) {
  const { t } = useI18n();
  const running = items.filter(active);
  const finished = items.filter((item) => !active(item));
  const known = running.map((item) => item.percent).filter((p): p is number => typeof p === "number");
  const percent = running.length && known.length
    ? Math.min(100, known.reduce((a, b) => a + b, 0) / known.length)
    : undefined;
  const failed = items.some((item) => item.status === "error");
  const attention: OrbAttention = !running.length && failed ? "error" : !running.length && finished.length ? "ready" : "idle";
  const tooltip = running.length
    ? t("ui.download.listRunning", { n: running.length })
    : failed ? t("ui.download.listFailed") : t("ui.download.listDone");

  const statusText = (item: DownloadListItem): string => {
    switch (item.status) {
      case "queued": return t("ui.download.queued");
      case "cancelling": return t("ui.download.cancelling");
      case "done": return t("ui.download.done");
      case "cancelled": return t("ui.download.cancelled");
      case "error": return item.message || t("ui.download.failed");
      default: return item.message || t("ui.download.downloading");
    }
  };

  return (
    <DockableModal
      open={open}
      minimized={minimized}
      onMinimizedChange={onMinimizedChange}
      canMinimize
      contained={contained}
      z={z}
      slot={slot}
      bottom={bottom}
      maxWidth={520}
      label={t("ui.download.listTitle")}
      orbLabel={t("ui.download.listTitle")}
      percent={percent}
      attention={attention}
      tooltip={tooltip}
    >
      <div className="p-5">
        <h3 className="m-0 mb-3 text-[15px] font-semibold">{t("ui.download.listTitle")}</h3>
        <div className="max-h-[min(56vh,420px)] overflow-y-auto">
          {items.map((item) => (
              <div key={item.id} className="flex items-start gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] leading-snug">{item.title}</div>
                  <div className="mt-1.5">
                    {item.status === "run" || item.status === "cancelling" ? (
                      <TransferProgress message={statusText(item)} percent={item.percent} speed={item.speed} />
                    ) : (
                      <p className={`m-0 text-[12.5px] leading-relaxed ${item.status === "error" ? "text-[var(--danger-text)]" : "text-[var(--meta)]"}`}>
                        {statusText(item)}
                      </p>
                    )}
                  </div>
                </div>
                {active(item) && onCancel ? (
                  <Btn className="shrink-0" disabled={item.status === "cancelling"} onClick={() => onCancel(item.id)}>
                    {t("ui.download.cancel")}
                  </Btn>
                ) : !active(item) && onDismiss ? (
                  <Btn className="shrink-0" onClick={() => onDismiss(item.id)}>{t("ui.download.dismiss")}</Btn>
                ) : null}
              </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2.5">
          {finished.length && onClearFinished ? (
            <Btn onClick={onClearFinished}>{t("ui.download.clearFinished")}</Btn>
          ) : null}
          {onOpenPage ? <Btn onClick={onOpenPage}>{openPageLabel || t("ui.download.openPage")}</Btn> : null}
          <Btn primary onClick={() => onMinimizedChange(true)}>{t("ui.download.collapse")}</Btn>
        </div>
      </div>
    </DockableModal>
  );
}
