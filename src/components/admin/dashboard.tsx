"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { useTickets } from "@/components/admin/tickets-data";
import { EmptyState, Notice, RowsSkeleton } from "@/components/shared/notice";
import { TicketStatusBadge } from "@/components/shared/ticket-status-badge";
import { TicketTrackMini } from "@/components/shared/ticket-track";
import { getTicketTrack } from "@/lib/domain/ticket-track";
import { getRequesterName, getTicketHeadline, getTicketTitle, type Ticket } from "@/lib/domain/tickets";
import { formatAge } from "@/lib/format";

export function Dashboard() {
  const { tickets, message, retry } = useTickets();
  // Oldest first: the longest-waiting ticket is the next one to pick up.
  const queue = [...tickets ?? []].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const needsReview = queue.filter((ticket) => ["Baru", "Ditinjau", "Menunggu Informasi"].includes(ticket.status));
  const inProgress = queue.filter((ticket) => ["Dijadwalkan", "Dikerjakan"].includes(ticket.status));

  return (
    <section aria-labelledby="dashboard-title">
      <h1 id="dashboard-title" className="page-title">Ringkasan</h1>
      {message ? <Notice tone="error" className="mt-6" onRetry={retry}>{message}</Notice> : null}
      {!tickets && !message ? <RowsSkeleton label="Memuat tiket..." className="mt-9 border-t border-foreground" /> : null}
      {tickets ? <>
        <p className="mt-1 text-muted-foreground">{needsReview.length} tiket perlu ditinjau, {inProgress.length} dijadwalkan atau dikerjakan.</p>

        <Queue id="review-title" title="Perlu ditinjau">
          {needsReview.length ? <ul>{needsReview.map((ticket) => (
            <li key={ticket.id}>
              <Link href={getTicketPath(ticket)} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-2 border-b px-1 py-3 transition-colors hover:bg-muted sm:px-3 xl:grid-cols-[minmax(0,1fr)_13rem_5rem_11rem]">
                <TicketName ticket={ticket} />
                <span className="order-3 col-span-2 text-[0.9375rem] text-muted-foreground xl:order-none xl:col-span-1 xl:truncate">{getRequesterName(ticket)}, {ticket.division}<span className="xl:hidden">, {formatAge(ticket.createdAt).toLowerCase()}</span></span>
                <span className="hidden text-[0.9375rem] text-muted-foreground tabular-nums xl:block">{formatAge(ticket.createdAt)}</span>
                <span className="justify-self-end xl:justify-self-start"><TicketStatusBadge status={ticket.status} /></span>
              </Link>
            </li>
          ))}</ul> : <EmptyState title="Tidak ada yang menunggu ditinjau">Request baru muncul di sini setelah dikirim.</EmptyState>}
        </Queue>

        <Queue id="progress-title" title="Dijadwalkan dan dikerjakan">
          {inProgress.length ? <ul>{inProgress.map((ticket) => (
            <li key={ticket.id}>
              <Link href={getTicketPath(ticket)} className="grid items-center gap-x-5 gap-y-3 border-b px-1 py-3 transition-colors hover:bg-muted sm:grid-cols-[minmax(0,1fr)_9rem] sm:px-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,24rem)_8rem]">
                <TicketName ticket={ticket} />
                <span className="sm:order-3 sm:col-span-2 xl:order-none xl:col-span-1"><TicketTrackMini steps={getTicketTrack(ticket)} /></span>
                <span className="text-[0.9375rem] font-semibold">{ticket.stage ?? ticket.status}</span>
              </Link>
            </li>
          ))}</ul> : <EmptyState title="Belum ada pekerjaan yang berjalan">Tiket pindah ke sini setelah statusnya Dijadwalkan atau Dikerjakan.</EmptyState>}
        </Queue>
      </> : null}
    </section>
  );
}

function Queue({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section aria-labelledby={id} className="mt-9"><h2 id={id} className="section-title border-b border-foreground pb-2.5">{title}</h2>{children}</section>;
}

function TicketName({ ticket }: { ticket: Ticket }) {
  return <span className="min-w-0"><span className="line-clamp-2 font-semibold break-words xl:line-clamp-1">{getTicketHeadline(ticket)}</span><span className="mt-0.5 block truncate text-[0.9375rem] text-muted-foreground">{ticket.type === "new-system" ? "Sistem baru" : getTicketTitle(ticket)}</span></span>;
}

function getTicketPath(ticket: Ticket) {
  return `/engineer/tickets/${encodeURIComponent(ticket.id)}`;
}
