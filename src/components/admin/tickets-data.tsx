"use client";

import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";

import { useApiData } from "@/lib/api-client";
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
  const { data, error, retry } = useApiData<{ tickets: Ticket[]; canRestore: boolean }>("/api/tickets", "Tiket belum dapat dimuat.");
  const [, setOpenCount] = useOpenCount();
  const tickets = data?.tickets;

  useEffect(() => {
    if (tickets) setOpenCount(tickets.filter(isTicketOpen).length);
  }, [tickets, setOpenCount]);

  return { tickets, canRestore: data?.canRestore ?? false, message: error, retry };
}
