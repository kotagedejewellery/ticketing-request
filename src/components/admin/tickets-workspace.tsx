"use client";

import { SearchIcon } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { useTickets } from "@/components/admin/tickets-data";
import { EmptyState, Notice, RowsSkeleton } from "@/components/shared/notice";
import { TicketStatusBadge } from "@/components/shared/ticket-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { getRequesterName, getTicketHeadline, getTicketSummary, getTicketTitle, isTicketOpen, REQUEST_TYPE_LABELS, TICKET_STATUSES, type Ticket } from "@/lib/domain/tickets";
import { formatDate } from "@/lib/format";

const columns = "lg:grid-cols-[9.5rem_minmax(0,1fr)_minmax(0,13rem)_7rem_11rem]";

export function TicketsWorkspace() {
  const { tickets, message } = useTickets();
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [divisionFilter, setDivisionFilter] = useState("all");
  const [query, setQuery] = useState("");

  const divisions = useMemo(() => [...new Set((tickets ?? []).map((ticket) => ticket.division))].sort(), [tickets]);
  const displayedTickets = (tickets ?? []).filter((ticket) => {
    const searchable = `${ticket.id} ${getTicketTitle(ticket)} ${getTicketSummary(ticket)} ${getRequesterName(ticket)} ${ticket.division}`.toLowerCase();
    return (typeFilter === "all" || ticket.type === typeFilter)
      && (statusFilter === "all" || ticket.status === statusFilter)
      && (divisionFilter === "all" || ticket.division === divisionFilter)
      && (!query.trim() || searchable.includes(query.trim().toLowerCase()));
  });

  const resetFilters = () => {
    setTypeFilter("all");
    setStatusFilter("all");
    setDivisionFilter("all");
    setQuery("");
  };

  return (
    <section aria-labelledby="tickets-title">
      <h1 id="tickets-title" className="page-title">Tiket</h1>
      {tickets ? <p className="mt-1 text-muted-foreground">{tickets.length} tiket, {tickets.filter(isTicketOpen).length} masih terbuka.</p> : null}

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-[minmax(0,1fr)_11rem_13rem_12rem]">
        <span className="relative col-span-2 sm:col-span-3 xl:col-span-1">
          <SearchIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-[1.125rem] -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label="Cari tiket" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari nomor, isi request, sistem, atau nama" className="pl-11" />
        </span>
        <FilterSelect label="Jenis request" value={typeFilter} onChange={setTypeFilter} options={[["all", "Semua jenis"], ...Object.entries(REQUEST_TYPE_LABELS)]} />
        <FilterSelect label="Status" value={statusFilter} onChange={setStatusFilter} options={[["all", "Semua status"], ...TICKET_STATUSES.map((status) => [status, status])]} />
        <div className="col-span-2 sm:col-span-1"><FilterSelect label="Divisi" value={divisionFilter} onChange={setDivisionFilter} options={[["all", "Semua divisi"], ...divisions.map((division) => [division, division])]} /></div>
      </div>

      {message ? <Notice tone="error" className="mt-6">{message}</Notice> : null}
      {!tickets && !message ? <RowsSkeleton label="Memuat tiket..." rows={8} className="mt-6 border-t border-foreground" /> : null}
      {displayedTickets.length ? <TicketList tickets={displayedTickets} /> : null}
      {tickets && !tickets.length ? <div className="mt-6 border-t border-foreground"><EmptyState title="Belum ada tiket">Request baru muncul di sini setelah dikirim.</EmptyState></div> : null}
      {tickets?.length && !displayedTickets.length ? <div className="mt-6 border-t border-foreground"><EmptyState title="Tidak ada tiket yang cocok">Ubah kata pencarian atau hapus saringan.</EmptyState><Button type="button" variant="outline" className="mt-4" onClick={resetFilters}>Hapus saringan</Button></div> : null}
    </section>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[][] }) {
  return <NativeSelect aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>{options.map(([optionValue, optionLabel]) => <option key={optionValue} value={optionValue}>{optionLabel}</option>)}</NativeSelect>;
}

function TicketList({ tickets }: { tickets: Ticket[] }) {
  return (
    <div className="mt-6">
      <div aria-hidden="true" className={`hidden gap-5 border-b border-foreground px-3 pb-2.5 text-sm font-medium text-muted-foreground lg:grid ${columns}`}><span>Nomor</span><span>Request</span><span>Requester</span><span>Masuk</span><span>Status</span></div>
      <ul className="border-t border-foreground lg:border-t-0">
        {tickets.map((ticket) => (
          <li key={ticket.id}>
            <Link href={`/engineer/tickets/${encodeURIComponent(ticket.id)}`} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1.5 border-b px-1 py-3 transition-colors hover:bg-muted sm:px-3 ${columns}`}>
              <span className="text-sm text-muted-foreground tabular-nums">{ticket.id}</span>
              <span className="order-3 col-span-2 min-w-0 lg:order-none lg:col-span-1"><span className="line-clamp-2 font-semibold break-words lg:line-clamp-1">{getTicketHeadline(ticket)}</span><span className="mt-0.5 block truncate text-[0.9375rem] text-muted-foreground">{ticket.type === "new-system" ? "Sistem baru" : getTicketTitle(ticket)}</span></span>
              <span className="order-4 col-span-2 text-[0.9375rem] lg:order-none lg:col-span-1 lg:truncate">{getRequesterName(ticket)}<span className="text-muted-foreground">, {ticket.division}</span></span>
              <span className="hidden text-[0.9375rem] text-muted-foreground tabular-nums lg:block">{formatDate(ticket.createdAt)}</span>
              <span className="order-2 justify-self-end lg:order-none lg:justify-self-start"><TicketStatusBadge status={ticket.status} stage={ticket.stage} /></span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
