"use client";

import { ArrowLeftIcon, ExternalLinkIcon, LoaderCircleIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

import { useOpenCount } from "@/components/admin/tickets-data";
import { CopyLinkButton } from "@/components/shared/copy-link-button";
import { Notice } from "@/components/shared/notice";
import { TicketStatusBadge } from "@/components/shared/ticket-status-badge";
import { TicketTimeline } from "@/components/shared/ticket-timeline";
import { TicketTrack } from "@/components/shared/ticket-track";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { findTicketSystem } from "@/lib/domain/systems";
import type { TicketEvent } from "@/lib/domain/ticket-events";
import { getTicketTrack } from "@/lib/domain/ticket-track";
import { canHaveStage, getRequesterName, getSafeExternalUrl, getTicketHeadline, getTicketTitle, isTicketOpen, TICKET_STAGES, TICKET_STATUSES, type Ticket, type TicketChanges, type TicketStage } from "@/lib/domain/tickets";
import { formatDateTime } from "@/lib/format";

type DetailResponse = { ticket: Ticket; history: TicketEvent[]; systems: { id: string; name: string }[] };

export function TicketDetailWorkspace({ ticketId }: { ticketId: string }) {
  const [detail, setDetail] = useState<DetailResponse>();
  const [status, setStatus] = useState<Ticket["status"]>();
  const [stage, setStage] = useState<TicketStage | "">("");
  const [publicProgress, setPublicProgress] = useState("");
  const [technicalClassification, setTechnicalClassification] = useState("");
  const [systemId, setSystemId] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [keepsMessage, setKeepsMessage] = useState(false);
  const [, setOpenCount] = useOpenCount();

  const applyDetail = (next: DetailResponse) => {
    setDetail(next);
    setStatus(next.ticket.status);
    setStage(next.ticket.stage ?? "");
    setPublicProgress(next.ticket.publicProgress);
    setTechnicalClassification(next.ticket.technicalClassification ?? "");
    setSystemId(findTicketSystem(next.ticket, next.systems)?.id ?? "");
    setKeepsMessage(false);
  };

  useEffect(() => {
    let active = true;
    void fetch(`/api/tickets/${encodeURIComponent(ticketId)}`)
      .then(async (response) => {
        const payload = await response.json().catch(() => undefined) as Partial<DetailResponse> & { message?: string };
        if (!response.ok || !payload.ticket || !payload.history || !payload.systems) throw new Error(payload.message ?? "Detail tiket belum dapat dimuat.");
        if (active) applyDetail({ ticket: payload.ticket, history: payload.history, systems: payload.systems });
      })
      .catch((cause) => { if (active) setMessage(cause instanceof Error ? cause.message : "Detail tiket belum dapat dimuat."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [ticketId]);

  const save = async () => {
    if (!detail || !status || !publicProgress.trim()) return;
    setMessage("");
    setIsSaved(false);
    setIsSaving(true);
    try {
      // Without a system chosen or removed, leave the ticket free to match one registered later.
      const wasConnected = Boolean(findTicketSystem(detail.ticket, detail.systems));
      const changes: Omit<TicketChanges, "stage"> & { stage: TicketStage | "" } = { ...(systemId || wasConnected ? { systemId } : {}), status, stage, publicProgress: publicProgress.trim(), technicalClassification: technicalClassification.trim() || undefined };
      const response = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(changes) });
      const payload = await response.json().catch(() => undefined) as { message?: string } | undefined;
      if (!response.ok) throw new Error(payload?.message ?? "Pembaruan tiket belum dapat disimpan.");
      const refreshed = await fetch(`/api/tickets/${encodeURIComponent(ticketId)}`);
      const next = await refreshed.json().catch(() => undefined) as Partial<DetailResponse> & { message?: string };
      if (!refreshed.ok || !next.ticket || !next.history || !next.systems) throw new Error(next.message ?? "Pembaruan tersimpan, tetapi detail terbaru belum dapat dimuat.");
      applyDetail({ ticket: next.ticket, history: next.history, systems: next.systems });
      const openChange = Number(isTicketOpen(next.ticket)) - Number(isTicketOpen(detail.ticket));
      setOpenCount((count) => count === undefined ? count : count + openChange);
      setIsSaved(true);
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Pembaruan tiket belum dapat disimpan.");
    } finally {
      setIsSaving(false);
    }
  };

  const backLink = <Link href="/engineer/tickets" className="-ml-1 inline-flex h-11 items-center gap-2 px-1 text-[0.9375rem] font-medium text-muted-foreground transition-colors hover:text-foreground"><ArrowLeftIcon aria-hidden="true" className="size-[1.125rem]" /> Semua tiket</Link>;

  if (isLoading) return (
    <div role="status">
      <span className="sr-only">Memuat detail tiket...</span>
      <div aria-hidden="true" className="grid gap-6 pt-14">
        <div className="h-8 w-3/5 animate-pulse rounded-md bg-border" />
        <div className="h-16 animate-pulse rounded-md bg-muted" />
        <div className="h-80 animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
  if (!detail || !status) return <div className="max-w-xl">{backLink}<Notice tone="error" className="mt-4">{message || "Detail tiket belum dapat dimuat."}</Notice></div>;

  const { ticket } = detail;
  const steps = getTicketTrack(ticket);
  const system = findTicketSystem(ticket, detail.systems);
  const showsStage = canHaveStage(ticket.type, status);
  const isMoved = status !== ticket.status || (showsStage && stage !== (ticket.stage ?? ""));
  const isMessageOutdated = isMoved && publicProgress.trim() === ticket.publicProgress;
  const canSave = Boolean(publicProgress.trim()) && (!isMessageOutdated || keepsMessage) && !isSaving;

  return (
    <section aria-labelledby="ticket-title">
      {backLink}
      <div className="mt-1 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="min-w-0 flex-1 basis-80">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 id="ticket-title" className="page-title min-w-0 break-words">{getTicketHeadline(ticket)}</h1>
            {steps.length ? null : <TicketStatusBadge status={ticket.status} />}
          </div>
          <p className="mt-1.5 text-muted-foreground"><span className="tabular-nums">{ticket.id}</span> · {system?.name ?? (ticket.type === "new-system" ? "Sistem baru" : getTicketTitle(ticket))} · {getRequesterName(ticket)}, {ticket.division}</p>
        </div>
        {ticket.trackingToken ? <CopyLinkButton path={`/lacak/${ticket.trackingToken}`} /> : null}
      </div>

      {steps.length ? <div className="mt-7 border-b pb-7 lg:-mx-4"><TicketTrack steps={steps} /></div> : null}

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_25rem] xl:gap-14">
        <section aria-labelledby="request-data-title" className="min-w-0"><h2 id="request-data-title" className="section-title">Permintaan</h2><TicketInformation ticket={ticket} /></section>

        <section aria-labelledby="update-title" className="h-fit rounded-xl bg-muted p-5 sm:p-6 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <h2 id="update-title" className="section-title">Perbarui tiket</h2>
          <div className="mt-5 grid gap-5">
            <UpdateField id="ticket-status" label="Status"><NativeSelect id="ticket-status" value={status} onChange={(event) => { setStatus(event.target.value as Ticket["status"]); setKeepsMessage(false); }}>{TICKET_STATUSES.map((item) => <option key={item}>{item}</option>)}</NativeSelect></UpdateField>
            {showsStage ? <UpdateField id="ticket-stage" label="Tahap"><NativeSelect id="ticket-stage" value={stage} onChange={(event) => { setStage(event.target.value as TicketStage | ""); setKeepsMessage(false); }}><option value="">Belum ditentukan</option>{TICKET_STAGES.map((item) => <option key={item}>{item}</option>)}</NativeSelect></UpdateField> : null}
            <UpdateField id="ticket-system" label="Sistem terkait"><NativeSelect id="ticket-system" value={systemId} onChange={(event) => setSystemId(event.target.value)}><option value="">Belum terhubung</option>{detail.systems.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</NativeSelect></UpdateField>
            <UpdateField id="public-progress" label="Pesan untuk requester" helper="Tampil di halaman pelacakan.">
              <Textarea id="public-progress" aria-required aria-describedby={isMessageOutdated ? "message-outdated public-progress-helper" : "public-progress-helper"} value={publicProgress} onChange={(event) => setPublicProgress(event.target.value)} />
              {isMessageOutdated ? <div id="message-outdated" role="status" className="rounded-lg bg-warning-soft px-3.5 py-3 text-[0.9375rem] leading-6 text-warning">
                <p>Posisi tiket berubah, tetapi pesannya masih yang lama. Tulis pesan baru, atau:</p>
                <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold"><input type="checkbox" checked={keepsMessage} onChange={(event) => setKeepsMessage(event.target.checked)} className="size-[1.125rem]" /> Pesan lama masih sesuai</label>
              </div> : null}
            </UpdateField>
            <UpdateField id="technical-classification" label="Catatan teknis" helper="Hanya terlihat oleh tim IT."><Input id="technical-classification" aria-describedby="technical-classification-helper" value={technicalClassification} onChange={(event) => setTechnicalClassification(event.target.value)} placeholder="Contoh: Investigasi alur transaksi" /></UpdateField>
            {message ? <Notice tone="error">{message}</Notice> : null}
            {isSaved && !isMoved && publicProgress.trim() === ticket.publicProgress ? <Notice tone="success">Pembaruan tersimpan.</Notice> : null}
            <Button type="button" className="h-12 w-full" disabled={!canSave} onClick={() => void save()}>{isSaving ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : null} {isSaving ? "Menyimpan..." : "Simpan pembaruan"}</Button>
          </div>
        </section>

        <section aria-labelledby="history-title" className="min-w-0"><h2 id="history-title" className="section-title mb-5">Riwayat</h2><TicketTimeline events={detail.history} createdAt={ticket.createdAt} internal /></section>
      </div>
    </section>
  );
}

function UpdateField({ id, label, helper, children }: { id: string; label: string; helper?: string; children: ReactNode }) {
  return <div className="grid gap-2"><Label htmlFor={id}>{label}</Label>{children}{helper ? <p id={`${id}-helper`} className="text-sm leading-5 text-muted-foreground">{helper}</p> : null}</div>;
}

function TicketInformation({ ticket }: { ticket: Ticket }) {
  const attachmentUrl = getSafeExternalUrl(ticket.attachmentUrl);
  const details = ticket.type === "new-system"
    ? [["Nama kebutuhan", ticket.needName], ["Masalah", ticket.currentProblem], ["Harapan", ticket.expectedOutcome], ["Pengguna", ticket.users], ["Urgensi", ticket.urgency], ["Deadline", ticket.deadline]]
    : ticket.type === "enhancement"
      ? [["Sistem", ticket.systemName], ["Perubahan", ticket.requestedChange], ["Alasan", ticket.reason], ["Urgensi", ticket.urgency]]
      : [["Sistem", ticket.affectedSystem], ["Kejadian", ticket.incident], ["Sejak", ticket.since], ["Dampak kerja", ticket.workImpact], ["Keterangan", ticket.additionalNotes]];
  const rows = [...details, ["Requester", `${getRequesterName(ticket)}, ${ticket.division}`], ["Masuk", formatDateTime(ticket.createdAt)]];

  return (
    <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
      {rows.map(([label, value]) => value ? <InfoRow key={label} label={label ?? ""}>{value}</InfoRow> : null)}
      {attachmentUrl ? <InfoRow label="Lampiran"><a href={attachmentUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold underline underline-offset-4"><ExternalLinkIcon aria-hidden="true" className="size-4" /> Buka lampiran</a></InfoRow> : null}
    </dl>
  );
}

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return <div className="grid gap-0.5 sm:col-span-2 sm:grid-cols-subgrid"><dt className="text-[0.9375rem] leading-6 text-muted-foreground">{label}</dt><dd className="max-w-[65ch] leading-6 break-words whitespace-pre-wrap">{children}</dd></div>;
}
