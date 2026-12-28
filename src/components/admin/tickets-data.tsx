"use client";

import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";

import { isTicketOpen, type Ticket } from "@/lib/domain/tickets";

type OpenCount = number | undefined;

const OpenCountContext = createContext<[OpenCount, Dispatch<SetStateAction<OpenCount>>]>([undefined, () => undefined]);

/** Shares the open-ticket count with the menu using data a page already loaded, so it costs no extra Sheets call. */
export function OpenCountProvider({ children }: { children: ReactNode }) {
  return <OpenCountContext value={useState<OpenCount>()}>{children}</OpenCountContext>;
}

export function useOpenCount() {
  return useContext(OpenCountContext);
}

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>();
  const [message, setMessage] = useState("");
  const [, setOpenCount] = useOpenCount();

  useEffect(() => {
    let active = true;
    void fetch("/api/tickets")
      .then(async (response) => {
        const payload = await response.json().catch(() => undefined) as { tickets?: Ticket[]; message?: string } | undefined;
        if (!response.ok) throw new Error(payload?.message ?? "Tiket belum dapat dimuat.");
        if (!active) return;
        const next = payload?.tickets ?? [];
        setTickets(next);
        setOpenCount(next.filter(isTicketOpen).length);
      })
      .catch((cause) => { if (active) setMessage(cause instanceof Error ? cause.message : "Tiket belum dapat dimuat."); });
    return () => { active = false; };
  }, [setOpenCount]);

  return { tickets, message };
}
