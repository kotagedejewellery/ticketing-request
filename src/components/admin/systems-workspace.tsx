"use client";

import { ArrowLeftIcon, ArrowUpRightIcon, CheckCircle2Icon, ExternalLinkIcon, LoaderCircleIcon, PlusIcon, SaveIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ActionConfirmationDialog, getActionCopy, type ActionOperation, type ConfirmationAction } from "@/components/admin/admin-management";
import { TicketStatusBadge } from "@/components/shared/ticket-status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SystemOverview, SystemWork } from "@/lib/domain/systems";
import { REQUEST_TYPE_LABELS } from "@/lib/domain/tickets";

async function getSystems() {
  const response = await fetch("/api/engineer/systems");
  const payload = await response.json().catch(() => undefined) as { systems?: SystemOverview[]; message?: string } | undefined;
  if (!response.ok || !payload?.systems) throw new Error(payload?.message ?? "Daftar sistem belum dapat dimuat.");
  return payload.systems;
}

async function sendSystem(path: string, method: "POST" | "PATCH" | "DELETE", body?: unknown) {
  const response = await fetch(`/api/admin/systems${path}`, { method, ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) });
  if (response.ok) return;
  const payload = await response.json().catch(() => undefined) as { message?: string } | undefined;
  throw new Error(payload?.message ?? "Sistem belum dapat diperbarui.");
}

function getErrorMessage(cause: unknown) {
  return cause instanceof Error ? cause.message : "Sistem belum dapat diproses.";
}

function useSystems() {
  const [systems, setSystems] = useState<SystemOverview[]>();
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    void getSystems()
      .then((next) => { if (active) setSystems(next); })
      .catch((cause) => { if (active) setMessage(getErrorMessage(cause)); });
    return () => { active = false; };
  }, []);

  return { systems, message, setMessage, reload: async () => setSystems(await getSystems()) };
}

export function SystemsWorkspace({ isAdmin }: { isAdmin: boolean }) {
  const { systems, message, setMessage, reload } = useSystems();
  const [successMessage, setSuccessMessage] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const addSystem = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setMessage("");
    setSuccessMessage("");
    setIsAdding(true);
    try {
      await sendSystem("", "POST", Object.fromEntries(new FormData(form)));
      form.reset();
      setSuccessMessage("Sistem berhasil ditambahkan.");
      await reload();
    } catch (cause) {
      setMessage(getErrorMessage(cause));
    } finally {
      setIsAdding(false);
    }
  };

  return <section aria-labelledby="systems-title">
    <div className="max-w-2xl"><h1 id="systems-title" className="document-title text-balance text-4xl sm:text-5xl">Sistem.</h1><p className="mt-3 leading-7 text-muted-foreground">Lihat semua sistem beserta pekerjaan yang sedang berjalan di masing-masing.</p></div>
    <Feedback message={message} successMessage={successMessage} />

    {!systems && !message ? <Loading label="Memuat daftar sistem..." /> : null}
    {systems?.length ? <ul className="mt-10 divide-y border-y document-rule">
      {systems.map((system) => <li key={system.id}><Link href={`/engineer/systems/${encodeURIComponent(system.id)}`} className="grid gap-3 px-1 py-5 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center sm:px-4">
        <div className="min-w-0"><p className="break-words font-medium">{system.name}</p><p className="mt-1 break-words text-sm text-muted-foreground">{system.type ?? "Tipe belum diisi"}</p></div>
        <p className="text-sm">{system.condition}{system.active ? null : <span className="block text-muted-foreground">Tidak tampil di form</span>}</p>
        <p className={system.activeWork.length ? "text-sm font-medium" : "text-sm text-muted-foreground"}>{system.activeWork.length ? `${system.activeWork.length} pekerjaan aktif` : "Tidak ada pekerjaan aktif"}{stagesOf(system) ? <span className="block font-normal text-muted-foreground">{stagesOf(system)}</span> : null}</p>
        <ArrowUpRightIcon aria-hidden="true" className="hidden size-4 text-muted-foreground sm:block" />
      </Link></li>)}
    </ul> : null}
    {systems && !systems.length ? <p role="status" className="mt-10 border-y document-rule py-12 text-center text-sm text-muted-foreground">{isAdmin ? "Belum ada sistem. Tambahkan sistem pertama di bawah." : "Belum ada sistem yang didaftarkan admin."}</p> : null}

    {isAdmin && systems ? <section aria-labelledby="add-system-title" className="mt-10">
      <h2 id="add-system-title" className="text-xl font-semibold tracking-[-0.02em]">Tambah sistem</h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">Sistem baru langsung tampil sebagai pilihan pada formulir request.</p>
      <form onSubmit={addSystem} className="mt-5 grid gap-4 sm:grid-cols-2">
        <SystemField id="system-name" name="name" label="Nama sistem" placeholder="Contoh: ERP KGJ Baru" minLength={2} maxLength={100} required disabled={isAdding} />
        <SystemField id="system-type" name="type" label="Tipe (opsional)" placeholder="Contoh: ERP" disabled={isAdding} />
        <SystemField id="system-url" name="url" type="url" label="URL produksi (opsional)" placeholder="https://" disabled={isAdding} />
        <Button type="submit" className="h-12 self-end" disabled={isAdding}>{isAdding ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : <PlusIcon aria-hidden="true" />} {isAdding ? "Menambah..." : "Tambah sistem"}</Button>
      </form>
    </section> : null}
  </section>;
}

export function SystemDetailWorkspace({ systemId, isAdmin }: { systemId: string; isAdmin: boolean }) {
  const router = useRouter();
  const { systems, message, setMessage, reload } = useSystems();
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationAction>();
  const [confirmationError, setConfirmationError] = useState("");
  const system = systems?.find(({ id }) => id === systemId);
  const path = `/${encodeURIComponent(systemId)}`;

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);
    try {
      await sendSystem(path, "PATCH", values);
      setSuccessMessage("Informasi sistem berhasil disimpan.");
      await reload();
    } catch (cause) {
      setMessage(getErrorMessage(cause));
    } finally {
      setIsSubmitting(false);
    }
  };

  const openConfirmation = (operation: ActionOperation) => {
    if (!system) return;
    setConfirmationError("");
    setConfirmation({ resource: "system", operation, id: system.id, name: system.name });
  };

  const confirmAction = async () => {
    if (!confirmation) return;
    setConfirmationError("");
    setMessage("");
    setIsSubmitting(true);
    try {
      if (confirmation.operation === "delete") {
        await sendSystem(path, "DELETE");
        router.replace("/engineer/systems");
        return;
      }
      await sendSystem(path, "PATCH", { active: confirmation.operation === "activate" });
      setSuccessMessage(getActionCopy(confirmation).successMessage);
      setConfirmation(undefined);
      await reload();
    } catch (cause) {
      setConfirmationError(getErrorMessage(cause));
    } finally {
      setIsSubmitting(false);
    }
  };

  return <section aria-label={system?.name ?? "Detail sistem"}>
    <Link href="/engineer/systems" className="inline-flex h-10 items-center gap-2 rounded-md px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><ArrowLeftIcon aria-hidden="true" className="size-4" /> Semua sistem</Link>
    <Feedback message={message} successMessage={successMessage} />
    {!systems && !message ? <Loading label="Memuat detail sistem..." /> : null}
    {systems && !system ? <p role="status" className="mt-6 text-muted-foreground">Sistem tidak ditemukan atau sudah dihapus.</p> : null}

    {system ? <>
      <header className="mt-6 border-b document-rule pb-6">
        <h1 className="document-title break-words text-balance text-4xl sm:text-5xl">{system.name}</h1>
        <p className="mt-3 text-muted-foreground">{system.type ?? "Tipe belum diisi"} · {system.condition}{system.active ? "" : " · Tidak tampil di form"}</p>
        {system.url ? <a href={system.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex max-w-full items-center gap-2 break-all text-sm font-medium underline underline-offset-4 hover:text-muted-foreground"><ExternalLinkIcon aria-hidden="true" className="size-4 shrink-0" /> {system.url}</a> : <p className="mt-3 text-sm text-muted-foreground">Belum ada URL produksi</p>}
      </header>

      <WorkList id="active-work-title" title="Pekerjaan aktif" work={system.activeWork} emptyMessage="Tidak ada pekerjaan yang sedang berjalan." />
      <WorkList id="past-work-title" title="Riwayat pekerjaan" work={system.pastWork} emptyMessage="Belum ada pekerjaan yang selesai atau dibatalkan." />

      {isAdmin ? <section aria-labelledby="manage-system-title" className="mt-10">
        <h2 id="manage-system-title" className="text-xl font-semibold tracking-[-0.02em]">Kelola sistem</h2>
        <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2">
          <SystemField key={`type-${system.type}`} id="system-type" name="type" label="Tipe" defaultValue={system.type} placeholder="Contoh: ERP" disabled={isSubmitting} />
          <SystemField key={`url-${system.url}`} id="system-url" name="url" type="url" label="URL produksi" defaultValue={system.url} placeholder="https://" disabled={isSubmitting} />
          <Button type="submit" className="h-12 sm:w-fit" disabled={isSubmitting}><SaveIcon aria-hidden="true" /> {isSubmitting ? "Menyimpan..." : "Simpan informasi"}</Button>
        </form>
        <div className="mt-7 flex flex-wrap items-center gap-3 border-t document-rule pt-5">
          <p className="mr-auto text-sm text-muted-foreground">{system.active ? "Sistem ini dapat dipilih pada formulir request." : "Sistem ini tidak ditampilkan pada formulir request."}</p>
          <Button type="button" variant="outline" className="h-11" disabled={isSubmitting} onClick={() => openConfirmation(system.active ? "deactivate" : "activate")}>{system.active ? "Nonaktifkan" : "Aktifkan"}</Button>
          <Button type="button" variant="destructive" className="h-11" disabled={isSubmitting} onClick={() => openConfirmation("delete")}><Trash2Icon aria-hidden="true" /> Hapus</Button>
        </div>
      </section> : null}
    </> : null}
    <ActionConfirmationDialog action={confirmation} error={confirmationError} isSubmitting={isSubmitting} onCancel={() => setConfirmation(undefined)} onConfirm={() => void confirmAction()} />
  </section>;
}

function WorkList({ id, title, work, emptyMessage }: { id: string; title: string; work: SystemWork[]; emptyMessage: string }) {
  return <section aria-labelledby={id} className="mt-10">
    <h2 id={id} className="text-xl font-semibold tracking-[-0.02em]">{title}</h2>
    {work.length ? <ul className="mt-4 divide-y border-y document-rule">
      {work.map((ticket) => <li key={ticket.id}><Link href={`/engineer/tickets/${encodeURIComponent(ticket.id)}`} className="grid gap-3 px-1 py-5 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:items-center sm:px-4">
        <p className="font-mono text-xs text-muted-foreground">{ticket.id}</p>
        <div className="min-w-0"><p className="line-clamp-2 break-words font-medium">{ticket.title}</p><p className="mt-1 text-sm text-muted-foreground">{REQUEST_TYPE_LABELS[ticket.type]} · Diperbarui {formatDate(ticket.updatedAt)}</p></div>
        <span className="justify-self-start"><TicketStatusBadge status={ticket.status} stage={ticket.stage} /></span>
      </Link></li>)}
    </ul> : <p className="mt-4 border-y document-rule py-6 text-sm text-muted-foreground">{emptyMessage}</p>}
  </section>;
}

function stagesOf(system: SystemOverview) {
  return [...new Set(system.activeWork.flatMap(({ stage }) => stage ?? []))].join(", ");
}

function SystemField({ id, label, ...props }: { id: string; label: string } & React.ComponentProps<typeof Input>) {
  return <div className="grid gap-2"><Label htmlFor={id}>{label}</Label><Input id={id} className="h-12" {...props} /></div>;
}

function Feedback({ message, successMessage }: { message: string; successMessage: string }) {
  return <div className="mt-4 grid gap-3" aria-live="polite">
    {message ? <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{message}</p> : null}
    {successMessage ? <p role="status" className="flex items-center gap-2 rounded-lg border border-success/30 bg-success/10 p-3 text-sm text-success-foreground"><CheckCircle2Icon aria-hidden="true" className="size-4" />{successMessage}</p> : null}
  </div>;
}

function Loading({ label }: { label: string }) {
  return <p role="status" className="mt-8 flex items-center gap-2 text-sm text-muted-foreground"><LoaderCircleIcon aria-hidden="true" className="size-4 animate-spin" /> {label}</p>;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(value));
}
