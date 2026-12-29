"use client";

import { LoaderCircleIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import type { EngineerSession } from "@/components/auth/engineer-login-form";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState, Notice, RowsSkeleton } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { useNotify } from "@/components/ui/toast";
import { apiRequest, getErrorMessage, useApiData } from "@/lib/api-client";

type ManagedUser = { id: string; username: string; name: string; role: "admin" | "engineer"; active: boolean };
export type ActionOperation = "activate" | "deactivate" | "delete" | "make-admin" | "make-engineer";
export type ConfirmationAction = { resource: "system" | "user"; operation: ActionOperation; id: string; name: string; description?: string };

const userChanges: Partial<Record<ActionOperation, Partial<ManagedUser>>> = {
  activate: { active: true },
  deactivate: { active: false },
  "make-admin": { role: "admin" },
  "make-engineer": { role: "engineer" },
};

export function AdminManagement({ user }: { user: EngineerSession }) {
  const router = useRouter();
  const notify = useNotify();
  const { data, error, retry, reload } = useApiData<{ users: ManagedUser[] }>("/api/admin/users", "Daftar pengguna belum dapat dimuat.");
  const [formError, setFormError] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [confirmation, setConfirmation] = useState<ConfirmationAction>();
  const [confirmationError, setConfirmationError] = useState("");
  const [passwordUser, setPasswordUser] = useState<ManagedUser>();
  const [renamedUser, setRenamedUser] = useState<ManagedUser>();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const users = data?.users;

  const addUser = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setFormError("");
    setIsBusy(true);
    try {
      await apiRequest("/api/admin/users", "Pengguna belum dapat ditambahkan.", "POST", values);
      setIsFormOpen(false);
      notify(`${String(values.name).trim()} ditambahkan sebagai pengguna.`);
      await reload();
    } catch (cause) {
      setFormError(getErrorMessage(cause, "Pengguna belum dapat ditambahkan."));
    } finally {
      setIsBusy(false);
    }
  };

  const openConfirmation = (operation: ActionOperation, managedUser: ManagedUser) => {
    const isSelf = managedUser.id === user.id;
    setConfirmationError("");
    setConfirmation({
      resource: "user",
      operation,
      id: managedUser.id,
      name: managedUser.name,
      description: isSelf && operation === "deactivate" ? "Ini akun Anda sendiri. Anda langsung keluar dan tidak bisa masuk lagi sampai diaktifkan admin lain."
        : isSelf && operation === "make-engineer" ? "Ini akun Anda sendiri. Anda tidak bisa lagi mengelola sistem dan pengguna, dan hanya admin lain yang bisa mengembalikannya." : undefined,
    });
  };

  const confirmAction = async () => {
    if (!confirmation) return;
    const { id, operation } = confirmation;
    const path = `/api/admin/users/${encodeURIComponent(id)}`;
    setConfirmationError("");
    setIsBusy(true);
    try {
      if (operation === "delete") await apiRequest(path, "Pengguna belum dapat dihapus.", "DELETE");
      else await apiRequest(path, "Pengguna belum dapat diperbarui.", "PATCH", userChanges[operation]);
      setConfirmation(undefined);
      notify(getActionCopy(confirmation).successMessage);
      if (id === user.id && (operation === "deactivate" || operation === "make-engineer")) {
        router.replace(operation === "deactivate" ? "/login" : "/engineer");
        router.refresh();
        return;
      }
      await reload();
    } catch (cause) {
      setConfirmationError(getErrorMessage(cause, "Pengguna belum dapat diperbarui."));
    } finally {
      setIsBusy(false);
    }
  };

  if (user.role !== "admin") return null;

  return (
    <section aria-labelledby="admin-management-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 id="admin-management-title" className="page-title">Pengguna</h1>
          <p className="mt-1 text-muted-foreground">Akun yang bisa masuk ke halaman engineer.</p>
        </div>
        <Button type="button" aria-expanded={isFormOpen} aria-controls="add-user" onClick={() => setIsFormOpen(true)} disabled={!users || isFormOpen}><PlusIcon aria-hidden="true" /> Tambah pengguna</Button>
      </div>
      {error ? <Notice tone="error" className="mt-5" onRetry={retry}>{error}</Notice> : null}

      {isFormOpen ? <section id="add-user" aria-labelledby="add-user-title" className="mt-6 rounded-xl bg-muted p-5 sm:p-6">
        <h2 id="add-user-title" className="section-title">Tambah pengguna</h2>
        <form onSubmit={addUser} className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field id="user-name" name="name" label="Nama" disabled={isBusy} autoFocus />
          <Field id="user-username" name="username" label="Username" autoComplete="off" disabled={isBusy} />
          <div className="grid content-start gap-2"><Label htmlFor="user-role">Role</Label><NativeSelect id="user-role" name="role" disabled={isBusy}><option value="engineer">Engineer</option><option value="admin">Admin</option></NativeSelect></div>
          <Field id="user-password" name="password" label="Password awal" helper="Minimal 12 karakter." type="password" autoComplete="new-password" minLength={12} disabled={isBusy} />
          {formError ? <Notice tone="error" className="sm:col-span-2">{formError}</Notice> : null}
          <div className="flex flex-wrap gap-3 sm:col-span-2">
            <Button type="submit" disabled={isBusy}>{isBusy ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : null} {isBusy ? "Menyimpan..." : "Simpan pengguna"}</Button>
            <Button type="button" variant="ghost" disabled={isBusy} onClick={() => { setFormError(""); setIsFormOpen(false); }}>Batal</Button>
          </div>
        </form>
      </section> : null}

      {!users && !error ? <RowsSkeleton label="Memuat pengguna..." rows={3} className="mt-6 border-t border-foreground" /> : null}
      {users ? <ul className="mt-6 border-t border-foreground">
        {users.map((managedUser) => (
          <li key={managedUser.id} className="grid gap-3 border-b px-1 py-3.5 sm:px-3 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center">
            <div className="flex min-w-0 items-center gap-1">
              <div className="min-w-0">
                <p className="font-semibold break-words">{managedUser.name}{managedUser.id === user.id ? <span className="font-normal text-muted-foreground"> (Anda)</span> : null}</p>
                <p className="mt-0.5 text-[0.9375rem] break-words text-muted-foreground">{managedUser.username} · {managedUser.active ? "Aktif" : "Nonaktif"}</p>
              </div>
              <Button type="button" variant="ghost" aria-label={`Ubah nama ${managedUser.name}`} title="Ubah nama" className="size-11 shrink-0 p-0" disabled={isBusy} onClick={() => setRenamedUser(managedUser)}><PencilIcon aria-hidden="true" /></Button>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="w-36"><NativeSelect aria-label={`Role ${managedUser.name}`} value={managedUser.role} disabled={isBusy} onChange={(event) => openConfirmation(event.target.value === "admin" ? "make-admin" : "make-engineer", managedUser)}><option value="engineer">Engineer</option><option value="admin">Admin</option></NativeSelect></span>
              <Button type="button" variant="outline" disabled={isBusy} onClick={() => setPasswordUser(managedUser)}>Atur ulang password</Button>
              <Button type="button" variant="outline" disabled={isBusy} onClick={() => openConfirmation(managedUser.active ? "deactivate" : "activate", managedUser)}>{managedUser.active ? "Nonaktifkan" : "Aktifkan"}</Button>
              {managedUser.id !== user.id ? <Button type="button" variant="destructive-outline" disabled={isBusy} onClick={() => openConfirmation("delete", managedUser)}><Trash2Icon aria-hidden="true" /> Hapus</Button> : null}
            </div>
          </li>
        ))}
        {users.length ? null : <li><EmptyState title="Belum ada pengguna yang dapat dikelola" /></li>}
      </ul> : null}
      {passwordUser ? <PasswordDialog user={passwordUser} onClose={() => setPasswordUser(undefined)} /> : null}
      {renamedUser ? <NameDialog user={renamedUser} onClose={() => setRenamedUser(undefined)} onSaved={async () => { if (renamedUser.id === user.id) router.refresh(); await reload(); }} /> : null}
      <ActionConfirmationDialog action={confirmation} error={confirmationError} isSubmitting={isBusy} onCancel={() => setConfirmation(undefined)} onConfirm={() => void confirmAction()} />
    </section>
  );
}

function NameDialog({ user, onClose, onSaved }: { user: ManagedUser; onClose: () => void; onSaved: () => Promise<void> }) {
  const notify = useNotify();
  const [name, setName] = useState(user.name);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      await apiRequest(`/api/admin/users/${encodeURIComponent(user.id)}`, "Nama belum dapat diubah.", "PATCH", { name });
      notify(`Nama ${user.name} diubah menjadi ${name.trim()}.`);
      onClose();
      await onSaved();
    } catch (cause) {
      setError(getErrorMessage(cause, "Nama belum dapat diubah."));
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !isSaving) onClose(); }}>
      <DialogContent showCloseButton={false} className="p-6">
        <form onSubmit={save} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Ubah nama {user.name}</DialogTitle>
            <DialogDescription className="text-base leading-6">Username {user.username} tetap dipakai untuk masuk. Riwayat tiket lama tetap memakai nama sebelumnya.</DialogDescription>
          </DialogHeader>
          <Field id="edit-user-name" label="Nama" minLength={2} maxLength={100} value={name} onChange={(event) => setName(event.target.value)} disabled={isSaving} />
          {error ? <Notice tone="error">{error}</Notice> : null}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>Batal</Button>
            <Button type="submit" disabled={isSaving || !name.trim() || name.trim() === user.name}>{isSaving ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : null} {isSaving ? "Menyimpan..." : "Simpan nama"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PasswordDialog({ user, onClose }: { user: ManagedUser; onClose: () => void }) {
  const notify = useNotify();
  const [password, setPassword] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);
    try {
      await apiRequest(`/api/admin/users/${encodeURIComponent(user.id)}`, "Password belum dapat diatur ulang.", "PATCH", { password });
      notify(`Password ${user.name} sudah diganti.`);
      onClose();
    } catch (cause) {
      setError(getErrorMessage(cause, "Password belum dapat diatur ulang."));
      setIsSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => { if (!open && !isSaving) onClose(); }}>
      <DialogContent showCloseButton={false} className="p-6">
        <form onSubmit={save} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>Atur ulang password {user.name}</DialogTitle>
            <DialogDescription className="text-base leading-6">Password lama langsung tidak berlaku. Sampaikan password baru kepada {user.name} secara pribadi.</DialogDescription>
          </DialogHeader>
          <Field id="new-password" label="Password baru" helper="Minimal 12 karakter." type={isVisible ? "text" : "password"} autoComplete="new-password" minLength={12} value={password} onChange={(event) => setPassword(event.target.value)} disabled={isSaving} />
          <label className="-mt-2 flex min-h-11 w-fit cursor-pointer items-center gap-2.5"><input type="checkbox" checked={isVisible} onChange={(event) => setIsVisible(event.target.checked)} className="size-[1.125rem]" /> Tampilkan password</label>
          {error ? <Notice tone="error">{error}</Notice> : null}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>Batal</Button>
            <Button type="submit" disabled={isSaving}>{isSaving ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : null} {isSaving ? "Menyimpan..." : "Ganti password"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ActionConfirmationDialog({ action, error, isSubmitting, onCancel, onConfirm }: { action?: ConfirmationAction; error: string; isSubmitting: boolean; onCancel: () => void; onConfirm: () => void }) {
  if (!action) return null;
  const { title, description, confirmLabel } = getActionCopy(action);
  return <ConfirmDialog title={title} description={action.description ?? description} confirmLabel={confirmLabel} isDestructive={action.operation === "delete"} error={error} isSubmitting={isSubmitting} onCancel={onCancel} onConfirm={onConfirm} />;
}

export function getActionCopy({ resource, operation, name }: ConfirmationAction) {
  if (operation === "delete") return { title: `Hapus ${name}?`, description: "Data yang dihapus tidak dapat dikembalikan.", confirmLabel: "Hapus", successMessage: `${name} dihapus.` };
  if (operation === "make-admin") return { title: `Jadikan ${name} admin?`, description: `${name} akan bisa mengelola sistem dan pengguna.`, confirmLabel: "Jadikan admin", successMessage: `${name} sekarang admin.` };
  if (operation === "make-engineer") return { title: `Jadikan ${name} engineer?`, description: `${name} tidak bisa lagi mengelola sistem dan pengguna.`, confirmLabel: "Jadikan engineer", successMessage: `${name} sekarang engineer.` };
  if (operation === "activate") return { title: `Aktifkan ${name}?`, description: resource === "system" ? "Sistem ini akan tampil sebagai pilihan pada formulir request." : `${name} bisa masuk lagi ke halaman engineer.`, confirmLabel: "Aktifkan", successMessage: `${name} diaktifkan.` };
  return { title: `Nonaktifkan ${name}?`, description: resource === "system" ? "Sistem ini tidak lagi tampil sebagai pilihan pada formulir request." : `${name} tidak bisa masuk ke halaman engineer sampai diaktifkan lagi.`, confirmLabel: "Nonaktifkan", successMessage: `${name} dinonaktifkan.` };
}

function Field({ id, label, helper, ...props }: { id: string; label: string; helper?: string } & React.ComponentProps<typeof Input>) {
  return <div className="grid content-start gap-2"><Label htmlFor={id}>{label}</Label><Input id={id} aria-describedby={helper ? `${id}-helper` : undefined} required {...props} />{helper ? <p id={`${id}-helper`} className="text-sm leading-5 text-muted-foreground">{helper}</p> : null}</div>;
}
