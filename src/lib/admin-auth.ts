import "server-only";

import crypto from "crypto";
import { cookies } from "next/headers";

// ─────────────────────────────────────────────────────────────
// Single-owner admin auth. A password (ADMIN_PASSWORD) is exchanged for an
// HMAC-signed session token stored in an httpOnly cookie. No third-party
// service; the secret (ADMIN_SESSION_SECRET) signs/verifies the token.
// ─────────────────────────────────────────────────────────────

export const SESSION_COOKIE = "admin_session";
const TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function getSecret(): string {
  // Fall back to the password so a missing secret never 500s; setting a
  // dedicated ADMIN_SESSION_SECRET is documented and recommended.
  const s = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD;
  if (!s) throw new Error("ADMIN_PASSWORD / ADMIN_SESSION_SECRET not configured");
  return s;
}

// Constant-time string compare that tolerates differing lengths.
function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) return false;
  return crypto.timingSafeEqual(ab, bb);
}

// Both the username and password must match. Compute both compares (no
// short-circuit) so timing doesn't reveal which field was wrong.
export function checkCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPass) return false;
  const userOk = safeEqual(username, expectedUser);
  const passOk = safeEqual(password, expectedPass);
  return userOk && passOk;
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
}

// Token format: "<issuedAtMs>.<hexSignature>"
export function createSessionToken(): string {
  const iat = String(Date.now());
  return `${iat}.${sign(iat)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const dot = token.indexOf(".");
  if (dot < 0) return false;
  const iat = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!/^\d+$/.test(iat)) return false;
  if (!safeEqual(sig, sign(iat))) return false;
  return Date.now() - Number(iat) < TTL_MS;
}

// Read the request cookie and report whether the session is valid.
export function getSession(): { valid: boolean } {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return { valid: verifySessionToken(token) };
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/nitesh",
    maxAge: Math.floor(TTL_MS / 1000),
  };
}
