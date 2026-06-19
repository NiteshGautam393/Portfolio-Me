"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from "lucide-react";

// Shared form primitives for the admin editor. Dark, on-brand, functional.

const inputCls =
  "w-full border border-bone/20 bg-bone/[0.04] px-3 py-2 font-mono text-[13px] text-bone outline-none focus:border-voltage";
const labelCls = "block font-mono text-[11px] uppercase tracking-[0.15em] text-bone/45";

export function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className={labelCls}>{label}</span>
      <input
        className={inputCls}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <label className="block space-y-1.5">
      <span className={labelCls}>{label}</span>
      <textarea
        className={`${inputCls} resize-y leading-relaxed`}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

// Editable list of plain strings (skills, bullets, tags, details).
export function StringList({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (v: string[]) => void;
}) {
  const set = (i: number, v: string) => onChange(values.map((x, j) => (j === i ? v : x)));
  const remove = (i: number) => onChange(values.filter((_, j) => j !== i));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= values.length) return;
    const next = [...values];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-1.5">
      <span className={labelCls}>{label}</span>
      <div className="space-y-1.5">
        {values.map((v, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <input className={inputCls} value={v} onChange={(e) => set(i, e.target.value)} />
            <RowButtons
              onUp={() => move(i, -1)}
              onDown={() => move(i, 1)}
              onRemove={() => remove(i)}
            />
          </div>
        ))}
      </div>
      <AddButton label="Add" onClick={() => onChange([...values, ""])} />
    </div>
  );
}

// Generic editor for an array of objects. The caller renders each row's fields.
export function RowList<T>({
  label,
  items,
  blank,
  onChange,
  renderRow,
  title,
}: {
  label: string;
  items: T[];
  blank: () => T;
  onChange: (v: T[]) => void;
  renderRow: (item: T, update: (patch: Partial<T>) => void) => React.ReactNode;
  title?: (item: T, index: number) => string;
}) {
  const update = (i: number, patch: Partial<T>) =>
    onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const remove = (i: number) => onChange(items.filter((_, j) => j !== i));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      <span className={labelCls}>{label}</span>
      {items.map((item, i) => (
        <div key={i} className="border border-bone/15 bg-bone/[0.02] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[11px] text-voltage">
              {title ? title(item, i) : `#${i + 1}`}
            </span>
            <RowButtons
              onUp={() => move(i, -1)}
              onDown={() => move(i, 1)}
              onRemove={() => remove(i)}
            />
          </div>
          <div className="space-y-3">{renderRow(item, (patch) => update(i, patch))}</div>
        </div>
      ))}
      <AddButton label={`Add ${label.replace(/s$/, "")}`} onClick={() => onChange([...items, blank()])} />
    </div>
  );
}

// Upload a file → returns its public URL into `onChange`.
export function UploadField({
  label,
  value,
  onChange,
  accept,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  accept: string;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy(true);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/nitesh/admin/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Upload failed");
      onChange(data.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <span className={labelCls}>{label}</span>
      <div className="flex items-center gap-1.5">
        <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />
        <label className="flex shrink-0 cursor-pointer items-center gap-1.5 border border-bone/25 px-3 py-2 font-mono text-[12px] text-bone/80 hover:border-voltage hover:text-voltage">
          <Upload size={13} /> {busy ? "…" : "Upload"}
          <input
            type="file"
            accept={accept}
            className="hidden"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {err && <p className="font-mono text-[11px] text-red-400">{err}</p>}
    </div>
  );
}

function RowButtons({
  onUp,
  onDown,
  onRemove,
}: {
  onUp: () => void;
  onDown: () => void;
  onRemove: () => void;
}) {
  const btn = "flex h-8 w-8 items-center justify-center border border-bone/20 text-bone/70 hover:border-voltage hover:text-voltage";
  return (
    <div className="flex shrink-0 gap-1.5">
      <button type="button" aria-label="Move up" className={btn} onClick={onUp}>
        <ArrowUp size={13} />
      </button>
      <button type="button" aria-label="Move down" className={btn} onClick={onDown}>
        <ArrowDown size={13} />
      </button>
      <button
        type="button"
        aria-label="Remove"
        className="flex h-8 w-8 items-center justify-center border border-bone/20 text-bone/70 hover:border-red-400 hover:text-red-400"
        onClick={onRemove}
      >
        <Trash2 size={13} />
      </button>
    </div>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 border border-bone/25 px-3 py-1.5 font-mono text-[12px] text-bone/80 hover:border-voltage hover:text-voltage"
    >
      <Plus size={13} /> {label}
    </button>
  );
}

// Helpers for nullable string fields (github/demo/link): "" ⇄ null.
export const toNull = (v: string): string | null => (v.trim() === "" ? null : v);
export const fromNull = (v: string | null): string => v ?? "";
