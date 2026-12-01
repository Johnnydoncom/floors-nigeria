"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, LogOut, UserRound } from "lucide-react";
import type { AuthUser } from "@/lib/api/types";
import { cn } from "@/lib/utils";

export type CustomerMode = "new" | "returning";

const field =
  "h-12 w-full rounded-lg border border-input bg-background px-4 text-sm outline-none transition focus:border-foreground/40 focus-visible:ring-2 focus-visible:ring-gold/30";

/**
 * The top of "Your details": who is buying.
 *
 * Signed in — a line saying so, with a way out. Otherwise a choice: a new
 * customer checks out as a guest (and may create an account with the same
 * details), a returning one signs in here without leaving checkout and has
 * their details filled in.
 */
export function CheckoutCustomer({
  user,
  mode,
  onModeChange,
  onSignedIn,
  onSignedOut,
  createAccount,
  onCreateAccountChange,
  password,
  onPasswordChange,
  passwordError,
}: {
  user: AuthUser | null;
  mode: CustomerMode;
  onModeChange: (mode: CustomerMode) => void;
  onSignedIn: (user: AuthUser) => void;
  onSignedOut: () => void;
  createAccount: boolean;
  onCreateAccountChange: (value: boolean) => void;
  password: string;
  onPasswordChange: (value: string) => void;
  passwordError?: string;
}) {
  if (user) {
    return <SignedIn user={user} onSignedOut={onSignedOut} />;
  }

  return (
    <div className="space-y-4">
      <div
        role="radiogroup"
        aria-label="New or returning customer"
        className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1"
      >
        {(
          [
            ["new", "New customer"],
            ["returning", "Returning customer"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={mode === value}
            onClick={() => onModeChange(value)}
            className={cn(
              "h-10 rounded-lg font-display text-[13px] font-semibold transition",
              mode === value
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "returning" ? (
        <SignInForm onSignedIn={onSignedIn} onGuest={() => onModeChange("new")} />
      ) : (
        <div className="rounded-xl border border-border bg-surface/60 p-4">
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={createAccount}
              onChange={(event) => onCreateAccountChange(event.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--charcoal)]"
            />
            <span>
              <span className="font-medium">Create an account with these details</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Optional. Track this order and check out faster next time. You can also continue as
                a guest.
              </span>
            </span>
          </label>
          {createAccount && (
            <div className="mt-4">
              <label htmlFor="checkout-password" className="mb-1.5 block text-[13px] font-medium">
                Choose a password
              </label>
              <input
                id="checkout-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                value={password}
                onChange={(event) => onPasswordChange(event.target.value)}
                aria-invalid={Boolean(passwordError) || undefined}
                aria-describedby="checkout-password-hint"
                className={cn(field, passwordError && "border-destructive")}
              />
              <p
                id="checkout-password-hint"
                className={cn(
                  "mt-1 text-xs",
                  passwordError ? "text-destructive" : "text-muted-foreground",
                )}
              >
                {passwordError ?? "At least 8 characters."}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SignedIn({ user, onSignedOut }: { user: AuthUser; onSignedOut: () => void }) {
  const [busy, setBusy] = useState(false);

  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-surface/60 p-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-background text-gold">
        <UserRound className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">Signed in as {user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
          setBusy(false);
          onSignedOut();
        }}
        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-muted-foreground transition hover:bg-background hover:text-foreground"
      >
        <LogOut className="h-3.5 w-3.5" aria-hidden /> Not you?
      </button>
    </div>
  );
}

function SignInForm({
  onSignedIn,
  onGuest,
}: {
  onSignedIn: (user: AuthUser) => void;
  onGuest: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Not a <form>: checkout is one already, and forms cannot nest.
  async function signIn() {
    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        user?: AuthUser;
        message?: string;
        errors?: Record<string, string[]>;
      };
      if (!response.ok || !payload.user) {
        setError(
          Object.values(payload.errors ?? {})[0]?.[0] ??
            payload.message ??
            "We couldn't sign you in. Check your details and try again.",
        );
        return;
      }
      onSignedIn(payload.user);
    } catch {
      setError("We couldn't reach our store. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-border bg-surface/60 p-4">
      <p className="text-sm text-muted-foreground">
        Sign in to fill in your details and keep this order in your account.
      </p>
      <div>
        <label htmlFor="checkout-login-email" className="mb-1.5 block text-[13px] font-medium">
          Email
        </label>
        <input
          id="checkout-login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={field}
        />
      </div>
      <div>
        <div className="mb-1.5 flex items-baseline justify-between gap-3">
          <label htmlFor="checkout-login-password" className="block text-[13px] font-medium">
            Password
          </label>
          <Link
            href="/account/forgot-password"
            target="_blank"
            className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <input
          id="checkout-login-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void signIn();
            }
          }}
          className={field}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={() => void signIn()}
          disabled={busy}
          className="btn btn-primary h-11 sm:w-auto"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Sign in
        </button>
        <button
          type="button"
          onClick={onGuest}
          className="h-11 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline sm:px-3"
        >
          Continue as a guest instead
        </button>
      </div>
    </div>
  );
}
