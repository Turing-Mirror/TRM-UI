import { useEffect, useRef, useState, type ReactNode } from "react";
import { HelpMark } from "./Tooltip";
import { Collapse } from "./motion";
import { useI18n } from "../i18n";

/**
 * 设置项：标签（+ 详细说明的问号）在上，控件在下。
 * 项与项之间**不画分隔线** —— 靠间距分组，线只会让一页设置看着像账单。
 */
export function Field({
  label,
  tip,
  desc,
  note,
  error,
  inline = false,
  control,
}: {
  label: string;
  /** 悬停问号里的解释。 */
  tip?: string;
  /** 控件上方的说明，也用来回显操作结果。 */
  desc?: string;
  /** 控件下方的补充，字更小，支持换行。 */
  note?: string;
  /** 本项填写有误时，紧贴控件下方显示。 */
  error?: string;
  /** 标签和控件排在同一行（开关、下拉这类窄控件）。 */
  inline?: boolean;
  control: ReactNode;
}) {
  const errorNode = (
    <Collapse open={Boolean(error)}>
      {error ? (
        <p role="alert" className="m-0 pt-1.5 text-[12.5px] text-[var(--danger-text)] leading-relaxed">
          {error}
        </p>
      ) : null}
    </Collapse>
  );
  if (inline) {
    return (
      <div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm leading-none">
            <span className="leading-normal">{label}</span>
            {tip ? <HelpMark title={tip} /> : null}
          </div>
          <div className="ml-auto">{control}</div>
        </div>
        {/* inline 版一度**不画 desc**，传了也当没传。「在线更新」正是这么栽的：
            点完「立即检查」，「已是最新」写进了 desc，然后被这里默默吞掉 ——
            界面上一个字都没变，看着就像按钮坏了。少画一个 prop 不会报错，
            所以这种漏洞只能靠不留死角来防。 */}
        {desc ? (
          <div className="text-[12.5px] text-[var(--help)] mt-2 leading-relaxed">
            {desc}
          </div>
        ) : null}
        {errorNode}
        {note ? (
          <div className="text-xs text-[var(--help)] mt-2 leading-[1.75] whitespace-pre-line">
            {note}
          </div>
        ) : null}
      </div>
    );
  }
  return (
    <div>
      <div className="flex items-center gap-2 text-sm mb-2 leading-none">
        <span className="leading-normal">{label}</span>
        {tip ? <HelpMark title={tip} /> : null}
      </div>
      {desc ? (
        <div className="text-[12.5px] text-[var(--help)] -mt-1 mb-2 leading-relaxed">
          {desc}
        </div>
      ) : null}
      {control}
      {errorNode}
      {note ? (
        <div className="text-xs text-[var(--help)] mt-2 leading-[1.75] whitespace-pre-line">
          {note}
        </div>
      ) : null}
    </div>
  );
}

export function Select({
  value,
  options,
  onChange,
  full = false,
  width,
  ariaLabel,
  disabled = false,
}: {
  value: string;
  options: { id: string; label: string }[];
  onChange: (v: string) => void;
  full?: boolean;
  width?: number;
  ariaLabel?: string;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  // 已保存的选项不在当前列表里（设备拔了、驱动重置了）时，原生 select 会画成
  // 一个**空框**：这一项看着像没设过，可后台仍然配着它。把它留在列表里并
  // 注明发生了什么，比装作没设过要诚实。
  const missing = Boolean(value) && !options.some((o) => o.id === value);
  return (
    // design-allow: 统一原生下拉选择组件的内部实现。
    <select
      aria-label={ariaLabel}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      style={width ? { minWidth: width } : undefined}
      className={[
        "text-[13px] text-[var(--ink)] bg-transparent appearance-none cursor-pointer",
        // design-allow: 与 1px inset 描边凑整以对齐同高输入框。
        "px-3.5 py-[7px] rounded-[var(--rs)] shadow-[inset_0_0_0_1px_var(--line)]",
        "outline-none focus:shadow-[inset_0_0_0_1px_var(--accent)] disabled:opacity-50 disabled:cursor-default",
        full ? "w-full" : "",
      ].join(" ")}
    >
      {options.length === 0 && !missing ? (
        <option value="">{t("ui.select.empty")}</option>
      ) : null}
      {missing ? (
        <option value={value}>
          {value}
          {t("ui.select.missing")}
        </option>
      ) : null}
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/** 轨道高度。把手上下贴齐轨道，所以两者共用这一个数。 */
const TRACK_H = 26;
/** 把手宽度。位置计算要用到它的具体数值，所以写死在这里而不是 CSS 里。
 *  比轨道高度窄一截：又高又细的竖条不好看，也不好瞄。 */
const KNOB_W = 21;

/**
 * 松手之后位移用的过渡：点轨道、按方向键带来的跳变，以及松手时把手从光标
 * 位置归到刻度上的那一下。
 *
 * 拖动中**没有过渡**，一帧都不留 —— 见下面 dragPct 的说明。
 */
const GLIDE_IDLE_MS = 190;

/**
 * 数值条。一条较粗的轨道 + 一个把手，把手推到哪里就是多少。
 *
 * 位置算法：把手左边缘 = `pct% - KNOB_W*pct/100`。这样 0% 时贴左边、100% 时
 * 贴右边，中间线性 —— 把手永远不会探出轨道。
 *
 * 填充条画到**把手的中心线**为止，右端是直角（rounded-l-md，右边不倒角）。
 * 这两件事必须一起成立，缺一个就露馅：
 *
 * - 右端倒角 + 画到中心：填充的圆头半径 13（轨道高的一半）比把手的 10.5 大，
 *   两段圆弧对不上，把手上下各露出一小块填充色 —— 一条月牙形的「缝」。
 * - 右端直角 + 画到把手右边缘：把手右侧是个半圆，最右那一点高度为零，而填充
 *   是个满高的方块，于是方块从把手的圆弧外面探出来，绕着把手右半边糊一圈蓝色
 *   —— 看着就是「颜色溢出到推子后面去了」。
 *
 * 直角 + 画到中心线才是对的：中心线正好是把手最宽的地方，满高的方块边正好被
 * 把手完全盖住。看到的边界只有「把手 | 轨道」这一条。
 *
 * **跟手是靠位置和数值解耦做到的，不是靠调过渡时长。**
 *
 * 数值是量化的（步长可能很粗），可把手要跟着手指走。这两件事没法用同一个数
 * 表示：让把手画在量化后的位置上，粗步长的条子就一格一格地跳；给它加个过渡
 * 去抹平跳格，把手就永远落在光标后面 —— 两头各挨一半。
 *
 * 所以拖动时把手画在**光标的真实位置**（dragPct），过渡时长为 0，一帧不差；
 * 抛给外面的仍然是量化后的值。松手时 dragPct 清空，把手用 GLIDE_IDLE_MS
 * 那条曲线滑到刻度上 —— 这一下「归位」本身就是在告诉用户「实际取到的是这一格」。
 *
 * 真正接受输入的是盖在上面那个透明的原生 range：键盘、触屏、无障碍、以及数值
 * 的量化全都由它负责。我们只是额外记一下光标在哪，用来画把手。
 */
export function RangeBar({
  value,
  min,
  max,
  step,
  onChange,
  ticks = 5,
  defaultValue,
  defaultMarkLabel,
  ariaLabel,
  disabled = false,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  /** 轨道上的刻度点数量，0 表示不画。 */
  ticks?: number;
  /** 初始/中性值位置。画成竖线；与之重合的刻度小点会跳过不画。 */
  defaultValue?: number;
  defaultMarkLabel?: string;
  ariaLabel?: string;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const span = max - min || 1;
  const pct = Math.min(100, Math.max(0, ((value - min) / span) * 100));
  const defaultPct =
    defaultValue != null && Number.isFinite(defaultValue)
      ? Math.min(100, Math.max(0, ((defaultValue - min) / span) * 100))
      : null;

  const trackRef = useRef<HTMLDivElement>(null);
  // 拖动中光标所在的百分比。null = 没在拖，把手画在量化后的位置上。
  const [dragPct, setDragPct] = useState<number | null>(null);
  const dragging = dragPct !== null;
  const valueRef = useRef(value);

  // 外部改了数值时，清掉可能卡住的 dragPct，否则把手停在旧位置。
  useEffect(() => {
    if (dragging) {
      valueRef.current = value;
      return;
    }
    if (valueRef.current !== value) {
      valueRef.current = value;
      setDragPct(null);
    }
  }, [value, dragging]);

  // 光标落在轨道哪儿（0..100）。把手中心的行程比轨道窄一个把手宽，所以要
  // 按「可走的那段」换算，否则推到两头时把手和光标会差半个把手。
  const pctFromClientX = (clientX: number): number => {
    const r = trackRef.current?.getBoundingClientRect();
    if (!r || r.width <= KNOB_W) return 0;
    const travel = r.width - KNOB_W;
    const x = clientX - r.left - KNOB_W / 2;
    return Math.min(100, Math.max(0, (x / travel) * 100));
  };

  // 光标在条子外面松开时，pointerup 不一定回到这个元素上（原生 range 会捕获
  // 指针，但触屏被打断、窗口失焦这些情况不保证）。挂一个窗口级的兜底，否则
  // 一次意外就把把手永久钉在光标最后出现的地方，再也不跟着数值走。
  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => setDragPct(pctFromClientX(e.clientX));
    const stop = () => setDragPct(null);
    // 在 window 上跟，不在元素上：手指拖出条子外面之后仍然算数，
    // 这是所有原生推子的行为。
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      window.removeEventListener("blur", stop);
    };
  }, [dragging]);

  // 一份过渡，两个元素共用 —— 这是「连贯」的全部内容。
  //
  // 把手和填充必须用同一套过渡。如果把手有 100ms 的 left 过渡、填充的 width
  // 一点过渡都没有：点一下轨道，颜色瞬间到位、把手还在慢慢挪，两者分家；
  // 拖动时反过来，颜色跟着光标、把手拖在后面。
  //
  // 把手走 left 不走 transform：transform 的百分比是按**自己的宽度**算的
  // （21px），不是按轨道宽度，translateX(50%) 只有 10.5px，位置全错。
  const glide = {
    transitionProperty: "left, width, box-shadow",
    transitionDuration: dragging ? "0ms" : `${GLIDE_IDLE_MS}ms`,
    transitionTimingFunction: "var(--ease)",
  } as const;

  const draw = dragPct ?? pct;
  const knobX = `calc(${draw}% - ${(KNOB_W * draw) / 100}px)`;
  const fillW = `calc(${draw}% - ${(KNOB_W * draw) / 100 - KNOB_W / 2}px)`;

  // 初始值竖线：与把手行程同一套坐标，左右各缩半个把手宽。
  const defaultMarkLeft =
    defaultPct != null
      ? `calc(${KNOB_W / 2}px + (100% - ${KNOB_W}px) * ${defaultPct / 100})`
      : null;

  const tickPcts =
    ticks > 1
      ? Array.from({ length: ticks }, (_, i) => (i / (ticks - 1)) * 100)
      : ticks === 1
        ? [50]
        : [];

  return (
    <div
      ref={trackRef}
      className="relative w-full rounded-md bg-[color-mix(in_srgb,var(--ink)_7%,transparent)] overflow-hidden"
      style={{ height: TRACK_H }}
    >
      {/* 渐变从左到右由浅到深：越推到右边颜色越实，一眼能看出推到了哪。
          右端直角：那一截在把手底下，圆角只会在把手边切出弧。 */}
      <div
        aria-hidden
        className="absolute inset-y-0 left-0 rounded-l-md bg-[linear-gradient(90deg,color-mix(in_srgb,var(--accent)_24%,transparent),color-mix(in_srgb,var(--accent)_66%,transparent))]"
        style={{ width: fillW, ...glide }}
      />
      {/* 刻度小点：均匀分位；与 defaultValue 重合的跳过（竖线已表示该位置）。 */}
      {tickPcts.length > 0 ? (
        <div aria-hidden className="absolute inset-0 pointer-events-none">
          {tickPcts.map((tickPct, i) => {
            if (defaultPct != null && Math.abs(tickPct - defaultPct) < 0.75) {
              return null;
            }
            const left = `calc(${KNOB_W / 2}px + (100% - ${KNOB_W}px) * ${tickPct / 100})`;
            return (
              <span
                key={i}
                className="absolute top-1/2 w-[3px] h-[3px] -mt-[1.5px] -ml-[1.5px] rounded-full bg-[color-mix(in_srgb,var(--ink)_22%,transparent)]"
                style={{ left }}
              />
            );
          })}
        </div>
      ) : null}
      {defaultMarkLeft != null ? (
        <div
          aria-hidden
          title={defaultMarkLabel ?? t("ui.range.defaultMark")}
          className="absolute top-[4px] bottom-[4px] w-[2px] rounded-sm bg-[color-mix(in_srgb,var(--ink)_38%,transparent)] pointer-events-none"
          style={{ left: defaultMarkLeft, transform: "translateX(-50%)" }}
        />
      ) : null}
      {/* 圆角方块把手（不是椭圆/胶囊）。 */}
      <div
        aria-hidden
        className={[
          "absolute inset-y-0 rounded-md bg-[var(--knob)]",
          "shadow-[0_1px_3px_rgba(0,0,0,.2),inset_0_0_0_1px_color-mix(in_srgb,var(--ink)_12%,transparent)]",
          dragging ? "!shadow-[0_2px_7px_rgba(0,0,0,.32)]" : "",
        ].join(" ")}
        style={{ left: knobX, width: KNOB_W, ...glide }}
      />
      {/* design-allow: 滑块组件内部的透明原生滑块输入。 */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={ariaLabel}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerDown={(e) => { if (!disabled) setDragPct(pctFromClientX(e.clientX)); }}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-default"
      />
    </div>
  );
}

export type SliderValueProps = {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
};

function decimalPlaces(value: number): number {
  const [significand, exponent = "0"] = String(value).toLowerCase().split("e");
  return Math.max(0, (significand.split(".")[1]?.length ?? 0) - Number(exponent));
}

function alignSliderValue(value: number, min: number, max: number, step: number): number {
  const bounded = Math.max(min, Math.min(max, value));
  if (!(step > 0)) return bounded;
  const precision = Math.max(decimalPlaces(min), decimalPlaces(step));
  const round = (n: number) => precision <= 100 ? Number(n.toFixed(precision)) : n;
  const intervals = (bounded - min) / step;
  // Decimal half-steps such as 0.15 / 0.1 may land just below .5 in binary.
  const nearest = round(min + Math.round(intervals + Number.EPSILON * Math.max(1, intervals)) * step);
  return Math.max(min, nearest > max ? round(nearest - step) : nearest);
}

/** Numeric readout shared by Slider and custom RangeBar rows. */
export function SliderValue({ value, min, max, step, onChange, format, ariaLabel,
  disabled = false, className = "text-[13px] min-w-[56px] text-right tabular-nums",
}: SliderValueProps) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLSpanElement>(null);
  const focusBack = useRef(false);
  // Enter may also cause blur. Close this session before notifying the parent.
  const editingNow = useRef(false);
  const shown = format ? format(value) : String(value);

  useEffect(() => {
    if (editing) { input.current?.focus(); input.current?.select(); }
    else if (focusBack.current) { focusBack.current = false; trigger.current?.focus(); }
  }, [editing]);
  useEffect(() => {
    if (disabled) { editingNow.current = false; setEditing(false); }
  }, [disabled]);

  const begin = () => {
    if (disabled || editingNow.current) return;
    editingNow.current = true;
    setDraft(String(value));
    setEditing(true);
  };
  const finish = (commit: boolean, restoreFocus = false) => {
    if (!editingNow.current) return;
    editingNow.current = false;
    focusBack.current = restoreFocus;
    setEditing(false);
    if (!commit || disabled || !draft.trim()) return;
    const parsed = Number(draft);
    if (!Number.isFinite(parsed)) return;
    const next = alignSliderValue(parsed, min, max, step);
    if (next !== value) onChange(next);
  };

  return <span className={`relative inline-grid ${className}`} onPointerDown={e => e.stopPropagation()} onClick={e => e.stopPropagation()}>
    <span ref={trigger} role="button" tabIndex={disabled || editing ? -1 : 0} aria-label={ariaLabel}
      aria-disabled={disabled || undefined} aria-hidden={editing || undefined}
      title={disabled ? undefined : t("ui.range.editValue")}
      className={`rounded-[var(--rs)] outline-none focus-visible:shadow-[0_0_0_1px_var(--accent)] ${editing ? "invisible" : disabled ? "" : "cursor-text"}`}
      onDoubleClick={e => { e.stopPropagation(); begin(); }}
      onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); begin(); } }}>
      {shown}
    </span>
    {/* design-allow: 滑块数值编辑框组件的内部实现。 */}
    {editing ? <input ref={input} type="text" inputMode="decimal" value={draft} disabled={disabled}
      aria-label={ariaLabel ?? t("ui.range.value")}
      className="trm-slider-value-input"
      onChange={e => setDraft(e.target.value)}
      onDoubleClick={e => e.stopPropagation()}
      onBlur={() => finish(true)}
      onKeyDown={e => {
        if (e.nativeEvent.isComposing) return;
        if (e.key === "Enter" || e.key === "Escape") {
          e.preventDefault(); e.stopPropagation(); finish(e.key === "Enter", true);
        }
      }} /> : null}
  </span>;
}

/** 一行数值条：条子在左，数值在右。 */
export function Slider({
  value,
  min,
  max,
  step,
  onChange,
  format,
  defaultValue,
  defaultMarkLabel,
  ariaLabel,
  disabled = false,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  /** 数值怎么显示（加单位、保留小数）。 */
  format?: (v: number) => string;
  defaultValue?: number;
  defaultMarkLabel?: string;
  ariaLabel?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-4 w-full">
      {/* 条子占满整行，不设上限：一格数值分到的像素最多，最好精调，看着也
          大方。右边只留数值那一列。设了上限的话，宽窗口下条子缩在左半边，
          右边空一大片，反而显得小家子气。 */}
      <div className="flex-1">
        <RangeBar
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={onChange}
          defaultValue={defaultValue}
          defaultMarkLabel={defaultMarkLabel}
          ariaLabel={ariaLabel}
          disabled={disabled}
        />
      </div>
      {/* tabular-nums：数字等宽，拖动时右边这一列不会因为 1 比 8 窄而抖。 */}
      <SliderValue value={value} min={min} max={max} step={step} onChange={onChange}
        format={format} ariaLabel={ariaLabel} disabled={disabled} />
    </div>
  );
}

/**
 * 开关。label 只给读屏：Row 已经有可见标题，再写一遍就重复了。
 * 不在 Row 里（比如详情头部）需要可见文字时传 text，点文字也能切换。
 *
 * busy：保存中。调用方先把 checked 改成新值（乐观更新），保存期间开关保持原样、不变暗，
 * 只是不再响应点击。保存时直接 disabled 会让开关闪一下暗再亮回来。
 */
export function Switch({ checked, onChange, label, text, disabled = false, busy = false }: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  text?: string;
  disabled?: boolean;
  busy?: boolean;
}) {
  const control = (
    <span className="trm-switch" data-busy={busy || undefined}>
      {/* design-allow: 开关组件内部的原生开关输入。 */}
      <input
        type="checkbox"
        role="switch"
        aria-label={text ? undefined : label}
        aria-checked={checked}
        aria-busy={busy || undefined}
        checked={checked}
        disabled={disabled}
        onChange={(e) => {
          if (!busy) onChange(e.target.checked);
        }}
      />
      <span className="trm-switch-track" aria-hidden="true" />
    </span>
  );
  if (!text) return control;
  return (
    <label className="trm-switch-labelled" data-busy={busy || undefined} data-disabled={disabled || undefined}>
      {control}
      <span>{text}</span>
    </label>
  );
}

export interface ToggleProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  tip?: string;
  tipPosition?: "start" | "end";
  look?: "default" | "inline" | "compact";
  align?: "center" | "start";
  className?: string;
  disabled?: boolean;
  appearance?: "custom" | "native";
}

export function Toggle({
  checked,
  onChange,
  label,
  tip,
  tipPosition = "start",
  look = "default",
  align = "center",
  className = "",
  disabled = false,
  appearance = "custom",
}: ToggleProps) {
  const alignClass = align === "start" ? "items-start" : "items-center";
  const gapClass = look === "default" ? "gap-3" : "gap-2";
  const labelClass =
    look === "compact"
      ? "text-[12.5px] text-[var(--ink-muted)]"
      : look === "inline"
        ? "text-[13px]"
        : "text-sm";
  const inputClass =
    appearance === "custom"
      ? "trm-check"
      : align === "start"
        ? "mt-0.5"
        : undefined;
  const helpNode = tip ? <HelpMark title={tip} /> : null;

  return (
    // 问号不能待在 <label> 里：button 也是 labelable 元素，排在复选框前面
    // 时它就成了这个 label 的 labeled control —— 悬停/按压整行都会把
    // :hover/:active 转发到问号上（误触发动效），点文字被转发给问号吞掉
    // （设置不切）。问号挪出去，label 的关联才只属于复选框。
    <div className={["flex", alignClass, gapClass, className].filter(Boolean).join(" ")}>
      {tipPosition === "start" ? helpNode : null}
      <label className={`flex ${alignClass} ${gapClass} select-none ${disabled ? "cursor-default" : "cursor-pointer"}`}>
        {/* design-allow: 勾选框组件内部的原生复选框输入。 */}
        <input
          type="checkbox"
          className={inputClass}
          data-align={appearance === "custom" && align === "start" ? "start" : undefined}
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className={labelClass}>{label}</span>
      </label>
      {tipPosition === "end" ? helpNode : null}
    </div>
  );
}
