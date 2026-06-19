"use client";

import { useState } from "react";
import { Lock } from "lucide-react";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/nitesh/admin/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Login failed");
      }
      // Reload so the server layout re-checks the session and shows the dashboard.
      window.location.reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Login failed");
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-6 text-bone">
      <form onSubmit={submit} className="w-full max-w-sm space-y-5 border border-bone/15 bg-bone/[0.02] p-8">
        <div className="flex items-center gap-2 text-voltage">
          <Lock size={18} />
          <h1 className="font-display text-xl uppercase tracking-tight">niteshOS · Admin</h1>
        </div>
        <p className="font-mono text-[12px] text-bone/50">Sign in to continue.</p>
        <input
          type="text"
          autoFocus
          autoComplete="off"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Username"
          className="w-full border border-bone/20 bg-bone/[0.04] px-3 py-2.5 font-mono text-[14px] text-bone outline-none focus:border-voltage"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full border border-bone/20 bg-bone/[0.04] px-3 py-2.5 font-mono text-[14px] text-bone outline-none focus:border-voltage"
        />
        {err && <p className="font-mono text-[12px] text-red-400">{err}</p>}
        <button
          type="submit"
          disabled={busy || !username || !password}
          className="w-full bg-voltage px-4 py-2.5 font-mono text-[13px] font-semibold uppercase tracking-wide text-ink disabled:opacity-40"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
