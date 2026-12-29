"use client";

import { useCallback, useEffect, useState } from "react";

const SESSION_ENDED = "irh:session-ended";
const SESSION_RESTORED = "irh:session-restored";

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

/** Calls an engineer API. Rejects with a message that can be shown as is. */
export async function apiRequest<T = unknown>(url: string, fallback: string, method: "GET" | "POST" | "PATCH" | "DELETE" = "GET", body?: unknown): Promise<T> {
  const response = await fetch(url, { method, ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) })
    .catch(() => { throw new ApiError("Tidak dapat terhubung ke server. Periksa koneksi Anda, lalu coba lagi.", 0); });
  const payload = await response.json().catch(() => undefined) as (T & { message?: string }) | undefined;
  if (response.status === 401) window.dispatchEvent(new Event(SESSION_ENDED));
  if (!response.ok || (!payload && response.status !== 204)) throw new ApiError(payload?.message ?? fallback, response.status);
  return payload as T;
}

export function getErrorMessage(cause: unknown, fallback: string) {
  return cause instanceof ApiError ? cause.message : fallback;
}

/** Loads on mount. `reload` keeps the current data on screen and resolves to undefined when it fails. */
export function useApiData<T>(url: string, fallback: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void apiRequest<T>(url, fallback)
      .then((next) => { if (active) setData(next); })
      .catch((cause) => { if (active) setError(getErrorMessage(cause, fallback)); });
    return () => { active = false; };
  }, [url, fallback, attempt]);

  const retry = useCallback(() => {
    setError("");
    setAttempt((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!error) return;
    window.addEventListener(SESSION_RESTORED, retry);
    return () => window.removeEventListener(SESSION_RESTORED, retry);
  }, [error, retry]);

  const reload = async () => {
    try {
      const next = await apiRequest<T>(url, fallback);
      setData(next);
      setError("");
      return next;
    } catch (cause) {
      setError(getErrorMessage(cause, fallback));
    }
  };

  return { data, error, retry, reload };
}

export function useSessionEnded() {
  const [hasEnded, setHasEnded] = useState(false);

  useEffect(() => {
    const end = () => setHasEnded(true);
    window.addEventListener(SESSION_ENDED, end);
    return () => window.removeEventListener(SESSION_ENDED, end);
  }, []);

  return {
    hasEnded,
    dismiss: () => setHasEnded(false),
    restore: () => {
      setHasEnded(false);
      window.dispatchEvent(new Event(SESSION_RESTORED));
    },
  };
}
