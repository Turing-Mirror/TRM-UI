import { useEffect, useRef, useState } from "react";

export type CodeInputProps = {
  value: string;
  onChange: (value: string) => void;
  /** Called once each time the value reaches `length` characters. */
  onComplete?: (value: string) => void;
  length?: number;
  /** Characters accepted. Default: digits only. */
  pattern?: RegExp;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  ariaLabel: string;
  id?: string;
  className?: string;
};

/**
 * 一次性验证码输入：显示为若干格，实际只有一个透明输入框盖在格子上。
 *
 * 不用「每格一个 input」：那种写法要自己处理粘贴拆分、退格跨格、输入法、
 * 浏览器与系统的验证码自动填充（autocomplete="one-time-code"），每一项都有平台差异。
 * 单个输入框把这些交给浏览器，格子只负责显示。
 */
export function CodeInput({
  value,
  onChange,
  onComplete,
  length = 6,
  pattern = /\d/,
  invalid,
  disabled,
  autoFocus,
  ariaLabel,
  id,
  className = "",
}: CodeInputProps) {
  const input = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const completed = useRef("");
  // 抖动只在每次进入错误状态时播放一次。不用 key 重启动画：重建节点会让输入框失去焦点。
  const [shaking, setShaking] = useState(false);
  const wasInvalid = useRef(false);

  useEffect(() => {
    if (invalid && !wasInvalid.current) setShaking(true);
    wasInvalid.current = Boolean(invalid);
  }, [invalid]);

  useEffect(() => {
    if (value.length < length) completed.current = "";
    else if (value.length === length && completed.current !== value) {
      completed.current = value;
      onComplete?.(value);
    }
  }, [value, length, onComplete]);

  const accept = (raw: string) =>
    Array.from(raw)
      .filter((ch) => pattern.test(ch))
      .join("")
      .slice(0, length);

  // 光标固定在末尾：格子按顺序填写，中间插入没有意义，也会让显示和实际值错位。
  const toEnd = () => {
    const el = input.current;
    if (el) el.setSelectionRange(el.value.length, el.value.length);
  };

  const active = Math.min(value.length, length - 1);

  return (
    <div
      className={`trm-code ${className}`}
      data-invalid={invalid || undefined}
      data-shake={shaking || undefined}
      onAnimationEnd={(e) => { if (e.target === e.currentTarget) setShaking(false); }}
      data-disabled={disabled || undefined}
    >
      {/* design-allow: 验证码组件的内部实现，格子只是它的显示层。 */}
      <input
        ref={input}
        id={id}
        className="trm-code-input"
        value={value}
        disabled={disabled}
        autoFocus={autoFocus}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        inputMode={pattern.source === "\\d" ? "numeric" : "text"}
        autoComplete="one-time-code"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        maxLength={length}
        onChange={(e) => onChange(accept(e.target.value))}
        onFocus={() => { setFocused(true); requestAnimationFrame(toEnd); }}
        onBlur={() => setFocused(false)}
        onSelect={toEnd}
      />
      {Array.from({ length }, (_, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="trm-code-cell"
          data-filled={i < value.length || undefined}
          data-active={(focused && i === active && !disabled) || undefined}
          data-caret={(focused && i === value.length && !disabled) || undefined}
        >
          {value[i] ?? ""}
        </span>
      ))}
    </div>
  );
}
