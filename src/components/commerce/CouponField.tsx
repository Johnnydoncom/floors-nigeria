"use client";

import { useId, useState } from "react";
import { Check, Loader2, Tag, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * "Have a coupon?" — folded to one line until wanted. The server decides
 * whether a code applies (and says why not); an applied code shows as a chip
 * that can be removed.
 */
export function CouponField({
  applied,
  error,
  checking,
  onApply,
  onRemove,
  className,
}: {
  applied: { code: string; summary: string } | null;
  error: string | null;
  /** A code was submitted and the server hasn't answered yet. */
  checking: boolean;
  onApply: (code: string) => void;
  onRemove: () => void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  // Two copies render (phone summary, desktop sidebar): ids must differ.
  const inputId = useId();
  const errorId = `${inputId}-error`;

  if (applied) {
    return (
      <div
        className={cn(
          "flex items-center gap-3 rounded-xl border border-[#1DAA53]/30 bg-[#1DAA53]/[0.06] p-3",
          className,
        )}
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#1DAA53] text-white">
          <Check className="h-4 w-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-mono text-sm font-semibold">{applied.code}</p>
          <p className="truncate text-xs text-[#137a3b]">{applied.summary}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft("");
            onRemove();
          }}
          aria-label={`Remove code ${applied.code}`}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-background hover:text-foreground"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
    );
  }

  if (!open && !error) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex h-10 items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline",
          className,
        )}
      >
        <Tag className="h-4 w-4 text-gold" aria-hidden /> Have a coupon code?
      </button>
    );
  }

  const apply = () => {
    const code = draft.trim();
    if (code) onApply(code);
  };

  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1.5 block text-[13px] font-medium">
        Coupon code
      </label>
      {/* Not a <form>: it sits inside checkout's own form. */}
      <div className="flex gap-2">
        <input
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value.toUpperCase())}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              apply();
            }
          }}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="e.g. WELCOME10"
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "h-11 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 font-mono text-sm uppercase outline-none transition focus:border-foreground/40 focus-visible:ring-2 focus-visible:ring-gold/30",
            error && "border-destructive",
          )}
        />
        <button
          type="button"
          onClick={apply}
          disabled={!draft.trim() || checking}
          className="btn btn-outline h-11 shrink-0 px-4 disabled:opacity-50"
        >
          {checking ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : "Apply"}
        </button>
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
