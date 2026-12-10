"use client";
/**
 * Design-system primitives. Every screen is built only from these, so a restyle changes
 * the look in one place. Sizes: 56px buttons, 48px minimum touch targets, 16px card radius.
 */
import Link from "next/link";
import { forwardRef, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { IconX } from "@tabler/icons-react";
import { feedback } from "@/lib/feel";

type Tone = "primary" | "secondary" | "quiet" | "ember" | "dawn";

const toneClass: Record<Tone, string> = {
  primary: "bg-tide text-on-tide [--edge:var(--c-tide-edge)]",
  secondary: "bg-surface text-text border-2 border-line [--edge:var(--c-line)]",
  quiet: "bg-transparent text-tide-ink underline-offset-4 hover:underline shadow-none!",
  ember: "bg-ember text-on-ember [--edge:var(--c-ember-edge)]",
  dawn: "bg-dawn text-[#1c2630] [--edge:#8c6220]",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone;
  full?: boolean;
  small?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { tone = "primary", full, small, className = "", onClick, children, ...rest },
  ref,
) {
  const pressable = tone !== "quiet";
  return (
    <button
      ref={ref}
      {...rest}
      onClick={(e) => {
        feedback("tap");
        onClick?.(e);
      }}
      className={[
        "font-display inline-flex items-center justify-center gap-2 rounded-[var(--radius-btn)] text-center font-extrabold select-none disabled:opacity-45",
        small ? "min-h-12 px-4 text-[1.0625rem]" : "min-h-14 px-6 text-[1.1875rem]",
        full ? "w-full" : "",
        pressable ? "pressable mb-1" : "min-h-12 px-2",
        toneClass[tone],
        className,
      ].join(" ")}
    >
      {children}
    </button>
  );
});

export function ButtonLink({
  href,
  tone = "primary",
  full,
  small,
  className = "",
  children,
  replace,
}: {
  href: string;
  tone?: Tone;
  full?: boolean;
  small?: boolean;
  className?: string;
  children: ReactNode;
  replace?: boolean;
}) {
  const pressable = tone !== "quiet";
  return (
    <Link
      href={href}
      replace={replace}
      onClick={() => feedback("tap")}
      className={[
        "font-display inline-flex items-center justify-center gap-2 rounded-[var(--radius-btn)] text-center font-extrabold select-none",
        small ? "min-h-12 px-4 text-[1.0625rem]" : "min-h-14 px-6 text-[1.1875rem]",
        full ? "w-full" : "",
        pressable ? "pressable mb-1" : "min-h-12 px-2",
        toneClass[tone],
        className,
      ].join(" ")}
    >
      {children}
    </Link>
  );
}

export function Card({ children, className = "", as: As = "section", tint }: { children: ReactNode; className?: string; as?: "section" | "div" | "article" | "li"; tint?: "tide" | "dawn" | "mist" }) {
  const tints = { tide: "bg-tide-soft", dawn: "bg-dawn-soft", mist: "bg-mist-soft" };
  return <As className={`rounded-[var(--radius-card)] p-5 ${tint ? tints[tint] : "bg-surface"} ${className}`}>{children}</As>;
}

export function Label({ children, htmlFor, className = "" }: { children: ReactNode; htmlFor?: string; className?: string }) {
  return (
    <label htmlFor={htmlFor} className={`mb-2 block text-[0.9375rem] font-semibold text-muted ${className}`}>
      {children}
    </label>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="mb-1 text-[0.8125rem] font-semibold tracking-wide text-muted uppercase">{children}</p>;
}

export function TextInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  maxLength = 200,
  autoFocus,
  inputMode,
  hint,
  autoComplete,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  maxLength?: number;
  autoFocus?: boolean;
  inputMode?: "text" | "numeric" | "tel";
  hint?: string;
  autoComplete?: string;
}) {
  const id = useId();
  return (
    <div className="mb-4">
      <Label htmlFor={id}>{label}</Label>
      <input
        id={id}
        type={type}
        value={value}
        maxLength={maxLength}
        autoFocus={autoFocus}
        inputMode={inputMode}
        autoComplete={autoComplete}
        autoCapitalize={autoComplete === "username" ? "none" : undefined}
        spellCheck={autoComplete ? false : undefined}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-12 w-full rounded-[var(--radius-input)] border-2 border-line bg-surface px-4 text-text placeholder:text-muted focus:border-tide focus:outline-none"
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-[0.875rem] text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  maxLength = 1200,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
}) {
  const id = useId();
  return (
    <div className="mb-4">
      <Label htmlFor={id}>{label}</Label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-[var(--radius-input)] border-2 border-line bg-surface px-4 py-3 text-text placeholder:text-muted focus:border-tide focus:outline-none"
      />
    </div>
  );
}

/** Big tappable answer tiles. Selected tiles fill with Tide and show a check. */
export function Tiles<T extends string | number>({
  options,
  value,
  onChange,
  label,
  columns = 1,
  render,
}: {
  options: readonly T[];
  value: T | null;
  onChange: (v: T) => void;
  label: string;
  columns?: 1 | 2 | 3;
  render?: (v: T) => ReactNode;
}) {
  const cols = { 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-3" }[columns];
  return (
    <div role="radiogroup" aria-label={label} className={`grid ${cols} gap-3`}>
      {options.map((o) => {
        const on = value === o;
        return (
          <button
            key={String(o)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => {
              feedback("tap");
              onChange(o);
            }}
            className={`pressable flex min-h-14 items-center justify-between gap-3 rounded-[var(--radius-card)] border-2 px-4 py-3 text-left font-semibold ${
              on ? "border-tide bg-tide text-on-tide [--edge:var(--c-tide-edge)]" : "border-line bg-surface text-text"
            }`}
          >
            <span>{render ? render(o) : String(o)}</span>
            {on && <Check />}
          </button>
        );
      })}
    </div>
  );
}

/** Multi-select chips. */
export function TagPicker({
  options,
  value,
  onChange,
  label,
  max,
  hideLabel,
}: {
  options: readonly string[];
  value: string[];
  onChange: (v: string[]) => void;
  label: string;
  max?: number;
  hideLabel?: boolean;
}) {
  return (
    <fieldset className="mb-4">
      <legend className={hideLabel ? "sr-only" : "mb-2 text-[0.9375rem] font-semibold text-muted"}>
        {label}
        {max ? ` (up to ${max})` : ""}
      </legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value.includes(o);
          const disabled = !on && !!max && value.length >= max;
          return (
            <button
              key={o}
              type="button"
              aria-pressed={on}
              disabled={disabled}
              onClick={() => {
                feedback("tap");
                onChange(on ? value.filter((x) => x !== o) : [...value, o]);
              }}
              className={`min-h-12 rounded-full border-2 px-4 text-[0.9375rem] font-semibold disabled:opacity-40 ${
                on ? "border-tide bg-tide text-on-tide" : "border-line bg-surface text-text"
              }`}
            >
              {on && <span className="mr-1 inline-block align-[-4px]"><Check size={18} /></span>}
              {o}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Free-text list builder: add your own items. */
export function ListBuilder({
  label,
  items,
  onChange,
  placeholder,
  max = 10,
}: {
  label: string;
  items: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
  max?: number;
}) {
  const [draft, setDraft] = useState("");
  const id = useId();
  const add = () => {
    const t = draft.trim();
    if (!t || items.includes(t) || items.length >= max) return;
    onChange([...items, t]);
    setDraft("");
  };
  return (
    <div className="mb-4">
      <Label htmlFor={id}>{label}</Label>
      {items.length > 0 && (
        <ul className="mb-2 space-y-2">
          {items.map((it) => (
            <li key={it} className="flex items-center justify-between gap-2 rounded-[var(--radius-input)] bg-surface-2 py-1 pr-1 pl-4">
              <span>{it}</span>
              <button type="button" onClick={() => onChange(items.filter((x) => x !== it))} className="min-h-12 min-w-12 rounded-full text-muted" aria-label={`Remove ${it}`}>
                <IconX size={20} className="mx-auto" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {items.length < max && (
        <div className="flex gap-2">
          <input
            id={id}
            value={draft}
            maxLength={160}
            placeholder={placeholder}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            className="min-h-12 flex-1 rounded-[var(--radius-input)] border-2 border-line bg-surface px-4 text-text placeholder:text-muted focus:border-tide focus:outline-none"
          />
          <Button type="button" small tone="secondary" onClick={add} disabled={!draft.trim()}>
            Add
          </Button>
        </div>
      )}
    </div>
  );
}

/** 1–10 (or any range) slider with a large readout. */
export function Slider({
  label,
  value,
  onChange,
  min = 1,
  max = 10,
  lowLabel,
  highLabel,
}: {
  label: string;
  value: number | null;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  lowLabel?: string;
  highLabel?: string;
}) {
  const id = useId();
  const v = value ?? Math.round((min + max) / 2);
  return (
    <div className="mb-4">
      <div className="flex items-end justify-between">
        <Label htmlFor={id}>{label}</Label>
        <output htmlFor={id} className="font-display text-3xl text-text">
          {value ?? "–"}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={1}
        value={v}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerDown={() => value == null && onChange(v)}
        className="h-12 w-full accent-[var(--c-tide)]"
      />
      {(lowLabel || highLabel) && (
        <div className="flex justify-between text-[0.8125rem] text-muted">
          <span>{lowLabel}</span>
          <span>{highLabel}</span>
        </div>
      )}
    </div>
  );
}

/** Row of numbered tap targets, e.g. urge strength 1–10. */
export function NumberPad({ label, value, onChange, from = 1, to = 10 }: { label: string; value: number | null; onChange: (v: number) => void; from?: number; to?: number }) {
  const nums = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-5 gap-2">
      {nums.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          onClick={() => {
            feedback("tap");
            onChange(n);
          }}
          className={`pressable font-display min-h-14 rounded-[var(--radius-input)] border-2 text-2xl ${
            value === n ? "border-tide bg-tide text-on-tide [--edge:var(--c-tide-edge)]" : "border-line bg-surface text-text"
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}

const FACES = ["Very low", "Low", "Okay", "Good", "Very good"];
/** Mood: 5 faces. */
export function MoodPicker({ value, onChange, label = "Mood" }: { value: number | null; onChange: (v: number) => void; label?: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-5 gap-2">
      {FACES.map((f, i) => {
        const n = i + 1;
        const on = value === n;
        return (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={f}
            onClick={() => {
              feedback("tap");
              onChange(n);
            }}
            className={`pressable flex min-h-16 flex-col items-center justify-center rounded-[var(--radius-input)] border-2 ${
              on ? "border-tide bg-tide text-on-tide [--edge:var(--c-tide-edge)]" : "border-line bg-surface text-text"
            }`}
          >
            <Face n={n} />
            <span className="mt-1 text-[0.6875rem] font-semibold">{f}</span>
          </button>
        );
      })}
    </div>
  );
}

function Face({ n }: { n: number }) {
  const mouth = ["M10 21 Q16 15 22 21", "M10 20 Q16 17 22 20", "M10 19 L22 19", "M10 18 Q16 22 22 18", "M9 17 Q16 25 23 17"][n - 1];
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
      <circle cx="16" cy="16" r="14" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="11.5" cy="13" r="1.8" fill="currentColor" />
      <circle cx="20.5" cy="13" r="1.8" fill="currentColor" />
      <path d={mouth} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** Thick, rounded progress bar with a small highlight sweep. */
export function Progress({ value, label, tone = "tide" }: { value: number; label: string; tone?: "tide" | "dawn" }) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)} className="relative h-4 w-full overflow-hidden rounded-full bg-surface-2">
      <div className={`relative h-full overflow-hidden rounded-full transition-[width] duration-500 ${tone === "tide" ? "bg-tide" : "bg-dawn"}`} style={{ width: `${pct}%` }}>
        {pct > 6 && <span className="absolute top-[3px] right-2 left-2 h-[4px] rounded-full bg-white/30" aria-hidden />}
      </div>
    </div>
  );
}

/** Bottom sheet for small flows (check-ins, confirmations). */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={onClose}
      aria-label={title}
      className="m-0 mt-auto w-full max-w-none bg-transparent p-0 backdrop:bg-black/50 sm:m-auto sm:max-w-lg"
    >
      <div className="anim-rise max-h-[85dvh] overflow-y-auto rounded-t-[24px] bg-bg p-5 pb-8 text-text sm:rounded-[24px]">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-2xl">{title}</h2>
          <button type="button" onClick={onClose} className="min-h-12 min-w-12 rounded-full text-muted" aria-label="Close">
            <IconX size={24} className="mx-auto" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return (
    <div className="flex min-h-14 items-center justify-between gap-4 py-2">
      <div>
        <label htmlFor={id} className="font-semibold">
          {label}
        </label>
        {hint && <p className="text-[0.875rem] text-muted">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => {
          feedback("tap");
          onChange(!checked);
        }}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${checked ? "bg-tide" : "bg-line"}`}
      >
        <span className={`absolute top-1 left-1 h-6 w-6 rounded-full bg-white transition-transform ${checked ? "translate-x-6" : ""}`} />
        <span className="sr-only">{checked ? "On" : "Off"}</span>
      </button>
    </div>
  );
}

/** Segmented choice for settings. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
  hideLabel,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (v: T) => void;
  hideLabel?: boolean;
}) {
  return (
    <fieldset className="py-2">
      <legend className={hideLabel ? "sr-only" : "mb-2 font-semibold"}>{label}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => {
              feedback("tap");
              onChange(o.value);
            }}
            className={`min-h-12 rounded-[var(--radius-input)] border-2 px-4 text-[0.9375rem] font-semibold ${
              value === o.value ? "border-tide bg-tide text-on-tide" : "border-line bg-surface text-text"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function TimeField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="flex min-h-14 items-center justify-between gap-4 py-2">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      <input
        id={id}
        type="time"
        value={value}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        className="min-h-12 min-w-0 shrink rounded-[var(--radius-input)] border-2 border-line bg-surface px-3 text-text"
      />
    </div>
  );
}

/** Standard screen layout: a single readable column. */
export function Screen({ children, className = "", wide }: { children: ReactNode; className?: string; wide?: boolean }) {
  return <main id="main" className={`mx-auto w-full ${wide ? "max-w-3xl" : "max-w-[36rem]"} px-5 pt-6 pb-36 ${className}`}>{children}</main>;
}

export function PageTitle({ children, sub }: { children: ReactNode; sub?: ReactNode }) {
  return (
    <header className="mb-6">
      <h1 className="text-[2rem]">{children}</h1>
      {sub && <p className="mt-1 text-muted">{sub}</p>}
    </header>
  );
}

export function Check({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** A check mark that draws itself (session done). */
export function DrawnCheck({ size = 96 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <circle cx="24" cy="24" r="22" fill="var(--c-dawn)" />
      <path className="anim-draw" d="M14 25l7 7 13-15" fill="none" stroke="#1c2630" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Empty({ title, children, art }: { title: string; children?: ReactNode; art?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-8 text-center">
      {art}
      <h2 className="mt-3 text-xl">{title}</h2>
      {children && <div className="mt-2 max-w-sm text-muted">{children}</div>}
    </div>
  );
}

export function Loading({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[40dvh] items-center justify-center">
      <span className="sr-only">{label}</span>
      <span className="h-3 w-24 overflow-hidden rounded-full bg-surface-2">
        <span className="block h-full w-1/3 rounded-full bg-tide/60" style={{ animation: "sweep 1.2s ease-in-out infinite" }} />
      </span>
    </div>
  );
}

export function BackLink({ href, children = "Back" }: { href: string; children?: ReactNode }) {
  return (
    <Link href={href} className="-ml-2 mb-2 inline-flex min-h-12 items-center gap-1 px-2 font-semibold text-tide-ink">
      <span aria-hidden>‹</span> {children}
    </Link>
  );
}

/** Small stat with an icon, used in the Today header and Progress. */
export function Stat({ icon, value, label, small }: { icon?: ReactNode; value: ReactNode; label: string; small?: boolean }) {
  return (
    <div className="flex flex-col items-center text-center">
      {icon}
      <span className={`font-display ${small ? "text-xl" : "text-[1.75rem]"} leading-none text-text`}>{value}</span>
      <span className="mt-1 text-[0.8125rem] text-muted">{label}</span>
    </div>
  );
}

export function Divider() {
  return <hr className="my-6 border-line" />;
}
