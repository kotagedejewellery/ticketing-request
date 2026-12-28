"use client";

import { LoaderCircleIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useEffect, useState } from "react";

import type { EngineerSession } from "@/components/auth/engineer-login-form";
import { EmptyState, Notice, RowsSkeleton } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";

type ManagedUser = { id: string; username: string; name: string; role: "admin" | "engineer"; active: boolean };
export type ActionOperation = "activate" | "deactivate" | "delete";
export type ConfirmationAction = { resource: "system" | "user"; operation: ActionOperation; id: string; name: string };

async function getUsers() {
  const response = await fetch("/api/admin/users");
  const payload = await response.json() as { users?: ManagedUser[]; message?: string };
  if (!response.ok) throw new Error(payload.message ?? "Data administrasi belum dapat dimuat.");
  return payload.users ?? [];
}

export function AdminManagement({ user }: { user: EngineerSession }) {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [message, setMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState<string>();
  const [confirmation, setConfirmation] = useState<ConfirmationAction>();
  const [confirmationError, setConfirmationError] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);

  const load = async (showLoading = false) => {
    if (showLoading) setIsLoading(true);
    setMessage("");
    try {
      setUsers(await getUsers());
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Data administrasi belum dapat dimuat.");
    } finally {
      if (showLoading) setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    void getUsers()
      .then((data) => { if (active) setUsers(data); })
      .catch((cause) => { if (active) setMessage(cause instanceof Error ? cause.message : "Data administrasi belum dapat dimuat."); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  const request = async (url: string, init: RequestInit, fallbackMessage: string) => {
    const response = await fetch(url, init);
    if (!response.ok) {
      const payload = await response.json().catch(() => undefined) as { message?: string } | undefined;
      throw new Error(payload?.message ?? fallbackMessage);
    }
  };

  const addUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setMessage("");
    setSuccessMessage("");
    setPendingAction("add-user");
    try {
      await request("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) }, "Pengguna belum dapat ditambahkan.");
      form.reset();
      setIsFormOpen(false);
      setSuccessMessage("Pengguna berhasil ditambahkan.");
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Pengguna belum dapat ditambahkan.");
    } finally {
      setPendingAction(undefined);
    }
  };

  const updateUserRole = async (managedUser: ManagedUser, role: ManagedUser["role"]) => {
    const actionKey = `user-role-${managedUser.id}`;
    setMessage("");
    setSuccessMessage("");
    setPendingAction(actionKey);
    try {
      await request(`/api/admin/users/${encodeURIComponent(managedUser.id)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role }) }, "Role pengguna belum dapat diperbarui.");
      setSuccessMessage(`Role ${managedUser.name} berhasil diperbarui.`);
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Role pengguna belum dapat diperbarui.");
    } finally {
      setPendingAction(undefined);
    }
  };

  const openConfirmation = (action: ConfirmationAction) => {
    setConfirmationError("");
    setConfirmation(action);
  };

  const confirmAction = async () => {
    if (!confirmation) return;

    const action = confirmation;
    const actionKey = `${action.resource}-${action.operation}-${action.id}`;
    const fallbackMessage = "Pengguna belum dapat diperbarui.";
    setConfirmationError("");
    setPendingAction(actionKey);
    try {
      await request(
        `/api/admin/users/${encodeURIComponent(action.id)}`,
        action.operation === "delete"
          ? { method: "DELETE" }
          : { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ active: action.operation === "activate" }) },
        action.operation === "delete" ? fallbackMessage.replace("diperbarui", "dihapus") : fallbackMessage,
      );
      setConfirmation(undefined);
      setSuccessMessage(getActionCopy(action).successMessage);
      await load();
    } catch (cause) {
      setConfirmationError(cause instanceof Error ? cause.message : "Aksi belum dapat diproses.");
    } finally {
      setPendingAction(undefined);
    }
  };

  if (user.role !== "admin") return null;

  const isBusy = isLoading || Boolean(pendingAction);
  const isAddingUser = pendingAction === "add-user";

  return (
    <section aria-labelledby="admin-management-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 id="admin-management-title" className="page-title">Pengguna</h1>
          <p className="mt-1 text-muted-foreground">Akun yang bisa masuk ke halaman engineer.</p>
        </div>
        <Button type="button" aria-expanded={isFormOpen} aria-controls="add-user" onClick={() => setIsFormOpen(true)} disabled={isLoading || isFormOpen}><PlusIcon aria-hidden="true" /> Tambah pengguna</Button>
      </div>
      <div aria-live="polite">
        {message ? <Notice tone="error" className="mt-5">{message}</Notice> : null}
        {successMessage ? <Notice tone="success" className="mt-5">{successMessage}</Notice> : null}
      </div>

      {isFormOpen ? <section id="add-user" aria-labelledby="add-user-title" className="mt-6 rounded-xl bg-muted p-5 sm:p-6">
        <h2 id="add-user-title" className="section-title">Tambah pengguna</h2>
        <form onSubmit={addUser} className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field id="user-name" name="name" label="Nama" disabled={isBusy} autoFocus />
          <Field id="user-username" name="username" label="Username" autoComplete="off" disabled={isBusy} />
          <div className="grid content-start gap-2"><Label htmlFor="user-role">Role</Label><NativeSelect id="user-role" name="role" disabled={isBusy}><option value="engineer">Engineer</option><option value="admin">Admin</option></NativeSelect></div>
          <Field id="user-password" name="password" label="Password awal" helper="Minimal 12 karakter." type="password" autoComplete="new-password" minLength={12} disabled={isBusy} />
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button type="submit" disabled={isBusy}>{isAddingUser ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : null} {isAddingUser ? "Menyimpan..." : "Simpan pengguna"}</Button>
            <Button type="button" variant="ghost" disabled={isBusy} onClick={() => setIsFormOpen(false)}>Batal</Button>
          </div>
        </form>
      </section> : null}

      {isLoading ? <RowsSkeleton label="Memuat pengguna..." rows={3} className="mt-6 border-t border-foreground" /> : <ul className="mt-6 border-t border-foreground" aria-busy={Boolean(pendingAction)}>
        {users.map((managedUser) => {
          const isChangingRole = pendingAction === `user-role-${managedUser.id}`;
          return <li key={managedUser.id} className="grid gap-3 border-b px-1 py-3.5 sm:px-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
            <div className="min-w-0">
              <p className="font-semibold break-words">{managedUser.name}{managedUser.id === user.id ? <span className="font-normal text-muted-foreground"> (Anda)</span> : null}</p>
              <p className="mt-0.5 text-[0.9375rem] break-words text-muted-foreground">{managedUser.username} · {managedUser.active ? "Aktif" : "Nonaktif"}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {isChangingRole ? <LoaderCircleIcon aria-label="Memperbarui role" className="size-4 animate-spin text-muted-foreground" /> : null}
              <span className="w-36"><NativeSelect aria-label={`Role ${managedUser.name}`} value={managedUser.role} disabled={isBusy} onChange={(event) => void updateUserRole(managedUser, event.target.value as ManagedUser["role"])}><option value="engineer">Engineer</option><option value="admin">Admin</option></NativeSelect></span>
              <Button type="button" variant="outline" disabled={isBusy} onClick={() => openConfirmation({ resource: "user", operation: managedUser.active ? "deactivate" : "activate", id: managedUser.id, name: managedUser.name })}>{managedUser.active ? "Nonaktifkan" : "Aktifkan"}</Button>
              {managedUser.id !== user.id ? <Button type="button" variant="destructive-outline" disabled={isBusy} onClick={() => openConfirmation({ resource: "user", operation: "delete", id: managedUser.id, name: managedUser.name })}><Trash2Icon aria-hidden="true" /> Hapus</Button> : null}
            </div>
          </li>;
        })}
        {users.length ? null : <li><EmptyState title="Belum ada pengguna yang dapat dikelola" /></li>}
      </ul>}
      <ActionConfirmationDialog action={confirmation} error={confirmationError} isSubmitting={Boolean(pendingAction)} onCancel={() => setConfirmation(undefined)} onConfirm={() => void confirmAction()} />
    </section>
  );
}

export function ActionConfirmationDialog({ action, error, isSubmitting, onCancel, onConfirm }: { action?: ConfirmationAction; error: string; isSubmitting: boolean; onCancel: () => void; onConfirm: () => void }) {
  if (!action) return null;
  const copy = getActionCopy(action);

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !isSubmitting) onCancel(); }}>
      <DialogContent showCloseButton={!isSubmitting} className="gap-5 p-6">
        <DialogHeader className="pr-10">
          <DialogTitle>{copy.title}</DialogTitle>
          <DialogDescription className="text-base leading-6">{copy.description}{action.operation === "delete" ? " Data yang dihapus tidak dapat dikembalikan." : ""}</DialogDescription>
        </DialogHeader>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" disabled={isSubmitting} onClick={onCancel}>Batal</Button>
          <Button type="button" variant={action.operation === "delete" ? "destructive" : "default"} disabled={isSubmitting} onClick={onConfirm}>{isSubmitting ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : null} {isSubmitting ? "Memproses..." : copy.confirmLabel}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function getActionCopy(action: ConfirmationAction) {
  const resourceLabel = action.resource === "system" ? "sistem" : "pengguna";
  if (action.operation === "delete") return { title: `Hapus ${resourceLabel}?`, description: `Anda akan menghapus ${action.name}.`, confirmLabel: "Hapus", successMessage: `${action.name} berhasil dihapus.` };
  const verb = action.operation === "activate" ? "Aktifkan" : "Nonaktifkan";
  return { title: `${verb} ${resourceLabel}?`, description: `Anda akan ${verb.toLowerCase()} ${action.name}.`, confirmLabel: verb, successMessage: `${action.name} berhasil ${action.operation === "activate" ? "diaktifkan" : "dinonaktifkan"}.` };
}

function Field({ id, label, helper, ...props }: { id: string; label: string; helper?: string } & React.ComponentProps<typeof Input>) {
  return <div className="grid content-start gap-2"><Label htmlFor={id}>{label}</Label><Input id={id} aria-describedby={helper ? `${id}-helper` : undefined} required {...props} />{helper ? <p id={`${id}-helper`} className="text-sm leading-5 text-muted-foreground">{helper}</p> : null}</div>;
}
