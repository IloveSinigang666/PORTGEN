"use client";

/**
 * Playful Pro color field (Phase A): native color swatch + hex text input.
 * The swatch is the accessible control; the hex field is for precision.
 */
export function SwatchField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const safe = /^#[0-9a-f]{6}$/i.test(value) ? value : "#000000";
  return (
    <span className="flex items-center gap-2.5">
      <input
        type="color"
        aria-label={label}
        value={safe}
        onChange={(event) => onChange(event.target.value)}
        className="h-8 w-8 cursor-pointer rounded-lg border border-line bg-transparent p-0.5"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] text-fg">{label}</span>
        <input
          type="text"
          aria-label={`${label} — hex value`}
          value={value}
          spellCheck={false}
          onChange={(event) => onChange(event.target.value)}
          className="mt-0.5 block w-full rounded-lg border border-line bg-card px-2 py-1 font-mono text-xs text-fg-muted transition focus-visible:border-brand-500 focus-visible:outline-none"
        />
      </span>
    </span>
  );
}
