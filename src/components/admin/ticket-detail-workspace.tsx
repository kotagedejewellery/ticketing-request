"use client";

import { ArrowLeftIcon, ExternalLinkIcon, LoaderCircleIcon, PencilIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { TicketCorrectionForm } from "@/components/admin/ticket-correction-form";
import { useOpenCount } from "@/components/admin/tickets-data";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { CopyLinkButton } from "@/components/shared/copy-link-button";
import { Notice } from "@/components/shared/notice";
import { TicketStatusBadge } from "@/components/shared/ticket-status-badge";
import { TicketTimeline } from "@/components/shared/ticket-timeline";
import { TicketTrack } from "@/components/shared/ticket-track";
import { useUnsavedChanges } from "@/components/shared/unsaved-changes";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useNotify } from "@/components/ui/toast";
import { ApiError, apiRequest, getErrorMessage, useApiData } from "@/lib/api-client";
import { findTicketSystem } from "@/lib/domain/systems";
import type { TicketEvent } from "@/lib/domain/ticket-events";
import { getTicketTrack } from "@/lib/domain/ticket-track";
import { canHaveStage, getRequesterName, getSafeExternalUrl, getTicketHeadline, getTicketTitle, isTicketOpen, TICKET_STAGES, TICKET_STATUSES, type Ticket, type TicketStage } from "@/lib/domain/tickets";
import { formatDateTime } from "@/lib/format";

type DetailResponse = { ticket: Ticket; history: TicketEvent[]; systems: { id: string; name: string }[]; canDelete: boolean };

type Draft = { status: Ticket["status"]; stage: TicketStage | ""; systemId: string; publicProgress: string; technicalClassification: string };

function toDraft({ ticket, systems }: DetailResponse): Draft {
  return {
    status: ticket.status,
    stage: ticket.stage ?? "",
    systemId: findTicketSystem(ticket, systems)?.id ?? "",
    publicProgress: ticket.publicProgress,
    technicalClassification: ticket.technicalClassification ?? "",
  };
}

/** Moves the form to the latest ticket but keeps every field the engineer changed. */
function rebaseDraft(draft: Draft, opened: Draft, latest: Draft): Draft {
  const edits = Object.entries(draft).filter(([field, value]) => value !== opened[field as keyof Draft]);
  return { ...latest, ...Object.fromEntries(edits) };
}

export function TicketDetailWorkspace({ ticketId }: { ticketId: string }) {
  const { data, error, retry, reload } = useApiData<DetailResponse>(`/api/tickets/${encodeURIComponent(ticketId)}`, "Detail tiket belum dapat dimuat.");

  return (
    <>
      <Link href="/engineer/tickets" className="-ml-1 inline-flex h-11 items-center gap-2 px-1 text-[0.9375rem] font-medium text-muted-foreground transition-colors hover:text-foreground"><ArrowLeftIcon aria-hidden="true" className="size-[1.125rem]" /> Semua tiket</Link>
      {error ? <Notice tone="error" className="mt-4 max-w-xl" onRetry={retry}>{error}</Notice> : null}
      {data ? <TicketEditor detail={data} reload={reload} /> : null}
      {!data && !error ? (
        <div role="status">
          <span className="sr-only">Memuat detail tiket...</span>
          <div aria-hidden="true" className="mt-3 grid gap-6">
            <div className="h-8 w-3/5 animate-pulse rounded-md bg-border" />
            <div className="h-16 animate-pulse rounded-md bg-muted" />
            <div className="h-80 animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
      ) : null}
    </>
  );
}

function TicketEditor({ detail, reload }: { detail: DetailResponse; reload: () => Promise<DetailResponse | undefined> }) {
  const notify = useNotify();
  const [draft, setDraft] = useState(() => toDraft(detail));
  const [keepsMessage, setKeepsMessage] = useState(false);
  const [message, setMessage] = useState("");
  const [conflict, setConflict] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [isCorrecting, setIsCorrecting] = useState(false);
  const [hasCorrection, setHasCorrection] = useState(false);
  const [, setOpenCount] = useOpenCount();
  const opened = toDraft(detail);
  const hasChanges = Object.entries(draft).some(([field, value]) => value !== opened[field as keyof Draft]);
  const { leaveDialog } = useUnsavedChanges(hasChanges || hasCorrection);
  const { status, stage, systemId, publicProgress, technicalClassification } = draft;

  const change = (changes: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...changes }));
    if (changes.status || changes.stage !== undefined) setKeepsMessage(false);
  };

  const save = async () => {
    setMessage("");
    setConflict("");
    setIsBusy(true);
    try {
      // Without a system chosen or removed, leave the ticket free to match one registered later.
      await apiRequest(`/api/tickets/${encodeURIComponent(detail.ticket.id)}`, "Pembaruan tiket belum dapat disimpan.", "PATCH", {
        ...(systemId || opened.systemId ? { systemId } : {}),
        status,
        stage,
        publicProgress: publicProgress.trim(),
        technicalClassification: technicalClassification.trim() || undefined,
        openedVersion: detail.ticket.updatedAt,
      });
      notify(`Tiket ${detail.ticket.id} diperbarui.`);
      const next = await reload();
      if (!next) return;
      setDraft((current) => rebaseDraft(current, draft, toDraft(next)));
      setKeepsMessage(false);
      const openChange = Number(isTicketOpen(next.ticket)) - Number(isTicketOpen(detail.ticket));
      setOpenCount((count) => count === undefined ? count : count + openChange);
    } catch (cause) {
      const text = getErrorMessage(cause, "Pembaruan tiket belum dapat disimpan.");
      if (cause instanceof ApiError && cause.status === 409) setConflict(text);
      else setMessage(text);
    } finally {
      setIsBusy(false);
    }
  };

  const loadLatest = async () => {
    setIsBusy(true);
    const latest = await reload();
    if (latest) {
      setDraft((current) => rebaseDraft(current, opened, toDraft(latest)));
      setKeepsMessage(false);
      setConflict("");
    }
    setIsBusy(false);
  };

  const { ticket } = detail;
  const steps = getTicketTrack(ticket);
  const system = findTicketSystem(ticket, detail.systems);
  const showsStage = canHaveStage(ticket.type, status);
  const isMoved = status !== ticket.status || (showsStage && stage !== (ticket.stage ?? ""));
  const isMessageOutdated = isMoved && publicProgress.trim() === ticket.publicProgress;
  const canSave = Boolean(publicProgress.trim()) && (!isMessageOutdated || keepsMessage) && !conflict && !isBusy;

  return (
    <section aria-labelledby="ticket-title">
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
        <section aria-labelledby="request-data-title" className="min-w-0">
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6 gap-y-2">
            <h2 id="request-data-title" className="section-title">Permintaan</h2>
            {isCorrecting ? null : <Button type="button" variant="outline" onClick={() => setIsCorrecting(true)}><PencilIcon aria-hidden="true" /> Koreksi isi request</Button>}
          </div>
          {isCorrecting ? <TicketCorrectionForm ticket={ticket} systemNames={detail.systems.map(({ name }) => name)} onDirtyChange={setHasCorrection} onLoadLatest={loadLatest} onClose={() => { setHasCorrection(false); setIsCorrecting(false); }} /> : <TicketInformation ticket={ticket} />}
        </section>

        <section aria-labelledby="update-title" className="h-fit rounded-xl bg-muted p-5 sm:p-6 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <h2 id="update-title" className="section-title">Perbarui tiket</h2>
          <div className="mt-5 grid gap-5">
            <UpdateField id="ticket-status" label="Status"><NativeSelect id="ticket-status" value={status} onChange={(event) => change({ status: event.target.value as Ticket["status"] })}>{TICKET_STATUSES.map((item) => <option key={item}>{item}</option>)}</NativeSelect></UpdateField>
            {showsStage ? <UpdateField id="ticket-stage" label="Tahap"><NativeSelect id="ticket-stage" value={stage} onChange={(event) => change({ stage: event.target.value as TicketStage | "" })}><option value="">Belum ditentukan</option>{TICKET_STAGES.map((item) => <option key={item}>{item}</option>)}</NativeSelect></UpdateField> : null}
            <UpdateField id="ticket-system" label="Sistem terkait"><NativeSelect id="ticket-system" value={systemId} onChange={(event) => change({ systemId: event.target.value })}><option value="">Belum terhubung</option>{detail.systems.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</NativeSelect></UpdateField>
            <UpdateField id="public-progress" label="Pesan untuk requester" helper="Tampil di halaman pelacakan.">
              <Textarea id="public-progress" aria-required aria-describedby={isMessageOutdated ? "message-outdated public-progress-helper" : "public-progress-helper"} value={publicProgress} onChange={(event) => change({ publicProgress: event.target.value })} />
              {isMessageOutdated ? <div id="message-outdated" role="status" className="rounded-lg bg-warning-soft px-3.5 py-3 text-[0.9375rem] leading-6 text-warning">
                <p>Posisi tiket berubah, tetapi pesannya masih yang lama. Tulis pesan baru, atau:</p>
                <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold"><input type="checkbox" checked={keepsMessage} onChange={(event) => setKeepsMessage(event.target.checked)} className="size-[1.125rem]" /> Pesan lama masih sesuai</label>
              </div> : null}
            </UpdateField>
            <UpdateField id="technical-classification" label="Catatan teknis" helper="Hanya terlihat oleh tim IT."><Input id="technical-classification" aria-describedby="technical-classification-helper" value={technicalClassification} onChange={(event) => change({ technicalClassification: event.target.value })} placeholder="Contoh: Investigasi alur transaksi" /></UpdateField>
            {message ? <Notice tone="error">{message}</Notice> : null}
            {conflict ? <Notice tone="error">{conflict} Muat versi terbaru dulu. Isian yang sudah Anda ubah tetap ada.<Button type="button" variant="outline" className="mt-3 mb-1 flex text-foreground" disabled={isBusy} onClick={() => void loadLatest()}>Muat versi terbaru</Button></Notice> : null}
            <Button type="button" className="h-12 w-full" disabled={!canSave} onClick={() => void save()}>{isBusy ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : null} {isBusy ? "Menyimpan..." : "Simpan pembaruan"}</Button>
          </div>
        </section>

        <section aria-labelledby="history-title" className="min-w-0"><h2 id="history-title" className="section-title mb-5">Riwayat</h2><TicketTimeline events={detail.history} createdAt={ticket.createdAt} internal />{detail.canDelete ? <DeleteTicket ticket={ticket} /> : null}</section>
      </div>
      {leaveDialog}
    </section>
  );
}

function DeleteTicket({ ticket }: { ticket: Ticket }) {
  const router = useRouter();
  const notify = useNotify();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const remove = async () => {
    setError("");
    setIsDeleting(true);
    try {
      await apiRequest(`/api/admin/tickets/${encodeURIComponent(ticket.id)}`, "Tiket belum dapat dihapus.", "PATCH", { deleted: true });
      notify(`Tiket ${ticket.id} dihapus.`);
      router.replace("/engineer/tickets");
    } catch (cause) {
      setError(getErrorMessage(cause, "Tiket belum dapat dihapus."));
      setIsDeleting(false);
    }
  };

  return (
    <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t pt-5">
      <p className="mr-auto max-w-[45ch] text-[0.9375rem] leading-6 text-muted-foreground">Hapus hanya tiket uji coba, ganda, atau spam. Untuk request yang tidak dikerjakan, pilih status Ditolak / Dibatalkan.</p>
      <Button type="button" variant="destructive-outline" onClick={() => { setError(""); setIsOpen(true); }}><Trash2Icon aria-hidden="true" /> Hapus tiket</Button>
      {isOpen ? <ConfirmDialog title={`Hapus tiket ${ticket.id}?`} description="Tiket hilang dari daftar, dan tautan pelacakan requester tidak bisa dibuka. Admin dapat memulihkannya lewat status Dihapus di halaman Tiket." confirmLabel="Hapus tiket" isDestructive isSubmitting={isDeleting} error={error} onCancel={() => setIsOpen(false)} onConfirm={() => void remove()} /> : null}
    </div>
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
