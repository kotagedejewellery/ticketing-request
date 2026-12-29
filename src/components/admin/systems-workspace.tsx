"use client";

import { cn } from "cn";
import { ArrowLeftIcon, ExternalLinkIcon, LoaderCircleIcon, PlusIcon, SearchIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ActionConfirmationDialog, getActionCopy, type ActionOperation, type ConfirmationAction } from "@/components/admin/admin-management";
import { EmptyState, Notice, RowsSkeleton } from "@/components/shared/notice";
import { TicketStatusBadge } from "@/components/shared/ticket-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useNotify } from "@/components/ui/toast";
import type { SystemOverview, SystemWork } from "@/lib/domain/systems";
import { apiRequest, getErrorMessage, useApiData } from "@/lib/api-client";
import { REQUEST_TYPE_LABELS } from "@/lib/domain/tickets";
import { formatDate } from "@/lib/format";

const columns = "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1.25fr)_11rem_minmax(0,1fr)_5.5rem]";

function useSystems() {
  const { data, ...rest } = useApiData<{ systems: SystemOverview[] }>("/api/engineer/systems", "Daftar sistem belum dapat dimuat.");
  return { systems: data?.systems, ...rest };
}

export function SystemsWorkspace({ isAdmin }: { isAdmin: boolean }) {
  const notify = useNotify();
  const { systems, error, retry, reload } = useSystems();
  const [formError, setFormError] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [query, setQuery] = useState("");

  const addSystem = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setFormError("");
    setIsAdding(true);
    try {
      await apiRequest("/api/admin/systems", "Sistem belum dapat ditambahkan.", "POST", values);
      setIsFormOpen(false);
      notify(`${String(values.name).trim()} ditambahkan.`);
      await reload();
    } catch (cause) {
      setFormError(getErrorMessage(cause, "Sistem belum dapat ditambahkan."));
    } finally {
      setIsAdding(false);
    }
  };

  const keyword = query.trim().toLowerCase();
  const displayedSystems = (systems ?? []).filter((system) => `${system.name} ${system.type ?? ""}`.toLowerCase().includes(keyword));
  const inDevelopment = (systems ?? []).filter((system) => system.condition === "Dalam pengembangan").length;

  return (
    <section aria-labelledby="systems-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 id="systems-title" className="page-title">Sistem</h1>
          {systems ? <p className="mt-1 text-muted-foreground">{systems.length} sistem, {inDevelopment} dalam pengembangan.</p> : null}
        </div>
        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <span className="relative min-w-0 flex-1 sm:w-60 sm:flex-none">
            <SearchIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-[1.125rem] -translate-y-1/2 text-muted-foreground" />
            <Input type="search" aria-label="Cari sistem" placeholder="Cari sistem" value={query} onChange={(event) => setQuery(event.target.value)} className="pl-11" />
          </span>
          {isAdmin ? <Button type="button" aria-expanded={isFormOpen} aria-controls="add-system" onClick={() => setIsFormOpen(true)} disabled={!systems || isFormOpen}><PlusIcon aria-hidden="true" /> Tambah sistem</Button> : null}
        </div>
      </div>
      {error ? <Notice tone="error" className="mt-5" onRetry={retry}>{error}</Notice> : null}

      {isFormOpen ? <section id="add-system" aria-labelledby="add-system-title" className="mt-6 rounded-xl bg-muted p-5 sm:p-6">
        <h2 id="add-system-title" className="section-title">Tambah sistem</h2>
        <p className="mt-1 text-[0.9375rem] leading-6 text-muted-foreground">Sistem baru langsung tampil sebagai pilihan pada formulir request.</p>
        <form onSubmit={addSystem} className="mt-5 grid gap-5 lg:grid-cols-3">
          <SystemField id="system-name" name="name" label="Nama sistem" placeholder="Contoh: ERP KGJ Baru" minLength={2} maxLength={100} required autoFocus disabled={isAdding} />
          <SystemField id="system-type" name="type" label="Tipe" optional placeholder="Contoh: ERP" disabled={isAdding} />
          <SystemField id="system-url" name="url" type="url" label="URL produksi" optional placeholder="https://" disabled={isAdding} />
          {formError ? <Notice tone="error" className="lg:col-span-3">{formError}</Notice> : null}
          <div className="flex flex-wrap gap-3 lg:col-span-3">
            <Button type="submit" disabled={isAdding}>{isAdding ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : null} {isAdding ? "Menyimpan..." : "Simpan sistem"}</Button>
            <Button type="button" variant="ghost" disabled={isAdding} onClick={() => { setFormError(""); setIsFormOpen(false); }}>Batal</Button>
          </div>
        </form>
      </section> : null}

      {!systems && !error ? <RowsSkeleton label="Memuat daftar sistem..." rows={8} className="mt-6 border-t border-foreground" /> : null}
      {displayedSystems.length ? <div className="mt-6">
        <div aria-hidden="true" className={cn("hidden gap-5 border-b border-foreground px-3 pb-2.5 text-sm font-medium text-muted-foreground lg:grid", columns)}><span>Sistem</span><span>Tipe</span><span>Kondisi</span><span>Pekerjaan aktif</span><span>Lokasi</span></div>
        <ul className="border-t border-foreground lg:border-t-0">
          {displayedSystems.map((system) => <li key={system.id}>
            <Link href={`/engineer/systems/${encodeURIComponent(system.id)}`} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-0.5 border-b px-1 py-3 transition-colors hover:bg-muted sm:px-3 lg:min-h-[2.8125rem] lg:py-1.5", columns)}>
              <span className="font-semibold break-words">{system.name}{system.active ? null : <span className="block text-sm font-normal text-muted-foreground">Tidak tampil di formulir</span>}</span>
              <span className={cn("order-3 col-span-2 text-[0.9375rem] break-words text-muted-foreground lg:order-none lg:col-span-1", !system.type && "hidden lg:block")}>{system.type ?? "Belum diisi"}</span>
              <span className="order-2 justify-self-end lg:order-none lg:justify-self-start">{system.condition === "Berjalan" ? <span className="text-[0.9375rem] text-muted-foreground">Berjalan</span> : <span className="inline-flex min-h-[1.625rem] items-center rounded-md bg-accent-soft px-2.5 text-[0.8125rem] font-semibold text-accent-soft-foreground">Dalam pengembangan</span>}</span>
              <span className={cn("order-4 col-span-2 text-[0.9375rem] lg:order-none lg:col-span-1", !system.activeWork.length && "hidden text-muted-foreground lg:block")}>{describeActiveWork(system)}</span>
              <span className="hidden text-[0.9375rem] text-muted-foreground lg:block">{system.url ? "Produksi" : "Lokal"}</span>
            </Link>
          </li>)}
        </ul>
      </div> : null}
      {systems && !systems.length ? <div className="mt-6 border-t border-foreground"><EmptyState title="Belum ada sistem">{isAdmin ? "Tekan Tambah sistem untuk mendaftarkan yang pertama." : "Admin belum mendaftarkan sistem."}</EmptyState></div> : null}
      {systems?.length && !displayedSystems.length ? <div className="mt-6 border-t border-foreground"><EmptyState title={`Tidak ada sistem bernama "${query.trim()}"`}>Periksa ejaannya atau kosongkan pencarian.</EmptyState></div> : null}
    </section>
  );
}

export function SystemDetailWorkspace({ systemId, isAdmin }: { systemId: string; isAdmin: boolean }) {
  const router = useRouter();
  const notify = useNotify();
  const { systems, error, retry, reload } = useSystems();
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationAction>();
  const [confirmationError, setConfirmationError] = useState("");
  const system = systems?.find(({ id }) => id === systemId);
  const path = `/api/admin/systems/${encodeURIComponent(systemId)}`;

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setFormError("");
    setIsSubmitting(true);
    try {
      await apiRequest(path, "Sistem belum dapat diperbarui.", "PATCH", values);
      notify("Informasi sistem disimpan.");
      await reload();
    } catch (cause) {
      setFormError(getErrorMessage(cause, "Sistem belum dapat diperbarui."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const openConfirmation = (operation: ActionOperation) => {
    if (!system) return;
    setConfirmationError("");
    const linkedTickets = system.activeWork.length + system.pastWork.length;
    setConfirmation({
      resource: "system",
      operation,
      id: system.id,
      name: system.name,
      description: operation === "delete" && linkedTickets ? `Data yang dihapus tidak dapat dikembalikan. ${linkedTickets} tiket akan terlepas dari sistem ini. Tiketnya sendiri tetap ada.` : undefined,
    });
  };

  const confirmAction = async () => {
    if (!confirmation) return;
    setConfirmationError("");
    setIsSubmitting(true);
    try {
      if (confirmation.operation === "delete") {
        await apiRequest(path, "Sistem belum dapat dihapus.", "DELETE");
        notify(getActionCopy(confirmation).successMessage);
        router.replace("/engineer/systems");
        return;
      }
      await apiRequest(path, "Sistem belum dapat diperbarui.", "PATCH", { active: confirmation.operation === "activate" });
      notify(getActionCopy(confirmation).successMessage);
      setConfirmation(undefined);
      await reload();
    } catch (cause) {
      setConfirmationError(getErrorMessage(cause, "Sistem belum dapat diproses."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section aria-label={system?.name ?? "Detail sistem"}>
      <Link href="/engineer/systems" className="-ml-1 inline-flex h-11 items-center gap-2 px-1 text-[0.9375rem] font-medium text-muted-foreground transition-colors hover:text-foreground"><ArrowLeftIcon aria-hidden="true" className="size-[1.125rem]" /> Semua sistem</Link>
      {!systems && !error ? <RowsSkeleton label="Memuat detail sistem..." className="mt-4" /> : null}
      {systems && !system ? <EmptyState title="Sistem tidak ditemukan">Sistem ini mungkin sudah dihapus.</EmptyState> : null}

      {system ? <header className="mt-1 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="min-w-0">
          <h1 className="page-title break-words">{system.name}</h1>
          <p className="mt-1.5 text-muted-foreground">{system.type ?? "Tipe belum diisi"} · {system.condition} · {system.url ? "Produksi" : "Lokal"}{system.active ? "" : " · Tidak tampil di formulir"}</p>
        </div>
        {system.url ? <a href={system.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 max-w-full items-center gap-2 font-semibold break-all underline underline-offset-4"><ExternalLinkIcon aria-hidden="true" className="size-4 shrink-0" /> {system.url}</a> : null}
      </header> : null}
      {error ? <Notice tone="error" className="mt-5" onRetry={retry}>{error}</Notice> : null}

      {system ? <>
        <WorkList id="active-work-title" title="Pekerjaan aktif" work={system.activeWork} emptyMessage="Tidak ada pekerjaan yang sedang berjalan" />
        <WorkList id="past-work-title" title="Riwayat pekerjaan" work={system.pastWork} emptyMessage="Belum ada pekerjaan yang selesai atau dibatalkan" />

        {isAdmin ? <section aria-labelledby="manage-system-title" className="mt-10 rounded-xl bg-muted p-5 sm:p-6">
          <h2 id="manage-system-title" className="section-title">Kelola sistem</h2>
          <form onSubmit={save} className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-end">
            <SystemField key={`name-${system.name}`} id="system-name" name="name" label="Nama sistem" defaultValue={system.name} minLength={2} maxLength={100} required disabled={isSubmitting} />
            <SystemField key={`type-${system.type}`} id="system-type" name="type" label="Tipe" defaultValue={system.type} placeholder="Contoh: ERP" disabled={isSubmitting} />
            <SystemField key={`url-${system.url}`} id="system-url" name="url" type="url" label="URL produksi" defaultValue={system.url} placeholder="https://" disabled={isSubmitting} />
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Menyimpan..." : "Simpan"}</Button>
          </form>
          {formError ? <Notice tone="error" className="mt-5">{formError}</Notice> : null}
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-input/50 pt-5">
            <p className="mr-auto text-[0.9375rem] text-muted-foreground">{system.active ? "Sistem ini dapat dipilih pada formulir request." : "Sistem ini tidak tampil pada formulir request."}</p>
            <Button type="button" variant="outline" disabled={isSubmitting} onClick={() => openConfirmation(system.active ? "deactivate" : "activate")}>{system.active ? "Nonaktifkan" : "Aktifkan"}</Button>
            <Button type="button" variant="destructive-outline" disabled={isSubmitting} onClick={() => openConfirmation("delete")}><Trash2Icon aria-hidden="true" /> Hapus</Button>
          </div>
        </section> : null}
      </> : null}
      <ActionConfirmationDialog action={confirmation} error={confirmationError} isSubmitting={isSubmitting} onCancel={() => setConfirmation(undefined)} onConfirm={() => void confirmAction()} />
    </section>
  );
}

function WorkList({ id, title, work, emptyMessage }: { id: string; title: string; work: SystemWork[]; emptyMessage: string }) {
  return (
    <section aria-labelledby={id} className="mt-9">
      <h2 id={id} className="section-title border-b border-foreground pb-2.5">{title}</h2>
      {work.length ? <ul>
        {work.map((ticket) => <li key={ticket.id}><Link href={`/engineer/tickets/${encodeURIComponent(ticket.id)}`} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 border-b px-1 py-3 transition-colors hover:bg-muted sm:px-3">
          <span className="min-w-0"><span className="line-clamp-2 font-semibold break-words">{ticket.title}</span><span className="mt-0.5 block text-[0.9375rem] text-muted-foreground"><span className="tabular-nums">{ticket.id}</span> · {REQUEST_TYPE_LABELS[ticket.type]} · Diperbarui {formatDate(ticket.updatedAt)}</span></span>
          <TicketStatusBadge status={ticket.status} stage={ticket.stage} />
        </Link></li>)}
      </ul> : <EmptyState title={emptyMessage} />}
    </section>
  );
}

function describeActiveWork(system: SystemOverview) {
  if (!system.activeWork.length) return "Tidak ada";
  const positions = [...new Set(system.activeWork.map(({ status, stage }) => stage ?? status))];
  return `${system.activeWork.length} tiket, ${positions.join(", ")}`;
}

function SystemField({ id, label, optional, ...props }: { id: string; label: string; optional?: boolean } & React.ComponentProps<typeof Input>) {
  return <div className="grid gap-2"><Label htmlFor={id}>{label} {optional ? <span className="font-normal text-muted-foreground">(opsional)</span> : null}</Label><Input id={id} {...props} /></div>;
}
