"use client";

import type { ReactNode } from "react";

/** Shared inspector inputs. Dumb components; tabs wire them to the store. */

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between text-xs font-medium text-fg-muted">
        {label}
        {hint ? <span className="text-[10px] text-fg-faint">{hint}</span> : null}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-line bg-card px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-faint focus:border-brand-500";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${inputClass} resize-y ${props.className ?? ""}`} />;
}

export function Select<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: readonly { value: T; label: string }[];
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      className={inputClass}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function Slider({
  value,
  min,
  max,
  step = 1,
  onChange,
  format,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  format?: (value: number) => string;
}) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="pf-ui-range h-1 flex-1 cursor-pointer appearance-none rounded-full bg-line accent-brand-500"
      />
      <span className="w-14 text-right font-mono text-xs text-fg-muted">
        {format ? format(value) : value}
      </span>
    </div>
  );
}

export function ColorInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Pick colour"
        className="h-8 w-8 cursor-pointer rounded border border-line bg-card"
      />
      <TextInput
        value={value}
        onChange={(event) => onChange(event.target.value)}
        spellCheck={false}
        className="font-mono text-xs uppercase"
      />
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-sm text-fg">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-brand-500"
      />
      {label}
    </label>
  );
}

/** Shell for repeatable lists (project items, CTAs, socials, bullets…). */
export function ListShell({
  label,
  count,
  max,
  onAdd,
  children,
}: {
  label: string;
  count: number;
  max: number;
  onAdd: () => void;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-fg-muted">
          {label} <span className="text-fg-faint">({count}/{max})</span>
        </span>
        <button
          type="button"
          onClick={onAdd}
          disabled={count >= max}
          className="rounded-md border border-line px-2 py-1 text-xs text-fg transition hover:border-brand-500 disabled:opacity-40"
        >
          + Add
        </button>
      </div>
      {children}
    </div>
  );
}

export function ItemCard({
  title,
  onRemove,
  onMoveUp,
  onMoveDown,
  children,
}: {
  title: string;
  onRemove: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  children: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-line bg-card/60 p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="truncate text-xs font-medium text-fg">{title}</span>
        <div className="flex shrink-0 items-center gap-1">
          {onMoveUp ? (
            <IconBtn label="Move up" onClick={onMoveUp}>
              ↑
            </IconBtn>
          ) : null}
          {onMoveDown ? (
            <IconBtn label="Move down" onClick={onMoveDown}>
              ↓
            </IconBtn>
          ) : null}
          <IconBtn label="Remove" onClick={onRemove} danger>
            ×
          </IconBtn>
        </div>
      </div>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

export function IconBtn({
  children,
  onClick,
  label,
  danger,
}: {
  children: ReactNode;
  onClick: () => void;
  label: string;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={`h-6 w-6 rounded border border-line text-xs leading-none transition hover:border-line-strong ${
        danger ? "text-red-400 hover:border-red-500" : "text-fg-muted"
      }`}
    >
      {children}
    </button>
  );
}
