"use client";

import { cn } from "cn";
import { useEffect, useState } from "react";

import { Notice } from "@/components/shared/notice";
import { TicketTimeline } from "@/components/shared/ticket-timeline";
import { VerticalTrack } from "@/components/shared/ticket-track";
import { Button } from "@/components/ui/button";
import type { PublicTicketEvent } from "@/lib/domain/ticket-events";
import { getTicketTrack } from "@/lib/domain/ticket-track";
import type { PublicTicket, TicketStage, TicketStatus } from "@/lib/domain/tickets";
import { formatDate, formatDateTime } from "@/lib/format";

type TrackingResponse = { ticket: PublicTicket; history: PublicTicketEvent[] };

const statusHeadlines: Record<TicketStatus, string> = {
  Baru: "Sudah kami terima",
  Ditinjau: "Sedang ditinjau",
  "Menunggu Informasi": "Menunggu informasi",
  Dijadwalkan: "Sudah dijadwalkan",
  Dikerjakan: "Sedang dikerjakan",
  Selesai: "Sudah selesai",
  "Ditolak / Dibatalkan": "Ditolak atau dibatalkan",
};

const stageHeadlines: Record<TicketStage, string> = {
  "PRD & Aset": "Kebutuhan sedang disusun",
  Inisialisasi: "Sistem sedang disiapkan",
  Pengembangan: "Sedang dikembangkan",
  Testing: "Sedang diuji",
  UAT: "Uji coba oleh pengguna",
};

const panelTones: Partial<Record<TicketStatus, string>> = {
  "Menunggu Informasi": "bg-warning-soft text-warning",
  Selesai: "bg-success-soft text-success",
  "Ditolak / Dibatalkan": "bg-muted text-muted-foreground",
};

export function TrackingPanel({ trackingToken }: { trackingToken: string }) {
  const [detail, setDetail] = useState<TrackingResponse>();
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    void getTrackingTicket(trackingToken)
      .then((payload) => { if (active) setDetail(payload); })
      .catch((cause) => { if (active) setMessage(cause instanceof Error ? cause.message : "Tiket belum dapat dimuat. Silakan coba lagi."); });
    return () => { active = false; };
  }, [trackingToken, attempt]);

  if (detail) return <TicketProgress {...detail} />;

  return (
    <section aria-labelledby="tracking-title" className="mx-auto w-full max-w-5xl">
      <h1 id="tracking-title" className="page-title">Progres request</h1>
      {message ? (
        <div className="mt-6 max-w-xl">
          <Notice tone="error">{message}</Notice>
          <Button type="button" variant="outline" className="mt-4" onClick={() => { setMessage(""); setAttempt((current) => current + 1); }}>Coba lagi</Button>
        </div>
      ) : (
        <div role="status" className="mt-6">
          <span className="sr-only">Memuat progres request...</span>
          <div aria-hidden="true" className="h-36 animate-pulse rounded-xl bg-accent-soft" />
        </div>
      )}
    </section>
  );
}

async function getTrackingTicket(trackingToken: string): Promise<TrackingResponse> {
  const response = await fetch(`/api/tracking/${encodeURIComponent(trackingToken)}`);
  const payload = await response.json().catch(() => undefined) as { ticket?: PublicTicket; history?: PublicTicketEvent[]; message?: string } | undefined;
  if (!response.ok || !payload?.ticket) throw new Error(payload?.message ?? "Tiket tidak ditemukan atau tautan sudah tidak berlaku.");
  return { ticket: payload.ticket, history: payload.history ?? [] };
}

function TicketProgress({ ticket, history }: TrackingResponse) {
  const steps = getTicketTrack(ticket, history);

  return (
    <section aria-labelledby="tracking-title" className="mx-auto w-full max-w-5xl">
      <p className="text-[0.9375rem] text-muted-foreground tabular-nums">{ticket.id}</p>
      <h1 id="tracking-title" className="mt-1 text-[1.625rem] leading-[1.2] font-semibold tracking-[-0.02em] break-words sm:text-[2.125rem]">{ticket.title}</h1>

      <div className={cn("mt-6 rounded-xl p-5 sm:p-7", panelTones[ticket.status] ?? "bg-accent-soft text-accent-soft-foreground")}>
        <h2 className="text-[1.25rem] leading-snug font-bold tracking-[-0.01em] text-foreground sm:text-[1.5rem]">{ticket.stage ? stageHeadlines[ticket.stage] : statusHeadlines[ticket.status]}</h2>
        <p className="mt-2 max-w-[65ch] leading-7 break-words whitespace-pre-wrap text-foreground">{ticket.publicProgress}</p>
        <p className="mt-3 text-sm">Diperbarui {formatDateTime(ticket.updatedAt)}</p>
      </div>

      <div className={cn("mt-10 grid gap-10", steps.length && "md:grid-cols-[17rem_minmax(0,1fr)] md:gap-16")}>
        {steps.length ? (
          <section aria-labelledby="journey-title">
            <h2 id="journey-title" className="section-title mb-5">Perjalanan request</h2>
            <VerticalTrack dense steps={steps.map((step) => ({
              key: step.label,
              title: step.label === "UAT" ? "UAT (uji coba pengguna)" : step.label,
              meta: step.reachedAt ? formatDate(step.reachedAt) : undefined,
              state: step.state,
            }))} />
          </section>
        ) : null}
        <section aria-labelledby="tracking-history-title">
          <h2 id="tracking-history-title" className="section-title mb-5">Pesan dari tim</h2>
          <TicketTimeline events={history} createdAt={ticket.createdAt} />
        </section>
      </div>
    </section>
  );
}
