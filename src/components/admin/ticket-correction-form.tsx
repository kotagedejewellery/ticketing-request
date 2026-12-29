"use client";

import { LoaderCircleIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { NativeSelectField, TextAreaField, TextField } from "@/components/requester/form-fields";
import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { useNotify } from "@/components/ui/toast";
import { ApiError, apiRequest, getErrorMessage } from "@/lib/api-client";
import { REQUEST_FIELD_LABELS, requestSchema, URGENCY_LEVELS, WORK_IMPACTS, type Ticket } from "@/lib/domain/tickets";

const LONG_FIELDS = ["currentProblem", "expectedOutcome", "requestedChange", "reason", "incident", "additionalNotes"];
const OPTIONAL_FIELDS = ["deadline", "attachmentUrl", "additionalNotes"];
const CHOICES: Record<string, readonly string[]> = { urgency: URGENCY_LEVELS, workImpact: WORK_IMPACTS };

type TicketCorrectionFormProps = {
  ticket: Ticket;
  systemNames: string[];
  onDirtyChange: (isDirty: boolean) => void;
  onLoadLatest: () => Promise<void>;
  onClose: () => void;
};

export function TicketCorrectionForm({ ticket, systemNames, onDirtyChange, onLoadLatest, onClose }: TicketCorrectionFormProps) {
  const notify = useNotify();
  // Only edited fields are kept, so loading a newer ticket refreshes all the others.
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<ReactNode>();
  const [isBusy, setIsBusy] = useState(false);

  const stored = ticket as Record<string, unknown>;
  const labels: Record<string, string> = REQUEST_FIELD_LABELS[ticket.type];
  const valueOf = (field: string) => edits[field] ?? String(stored[field] ?? "");
  const isDirty = Object.entries(edits).some(([field, value]) => value !== String(stored[field] ?? ""));

  const change = (field: string, value: string) => {
    const next = { ...edits, [field]: value };
    setEdits(next);
    setErrors((current) => ({ ...current, [field]: "" }));
    onDirtyChange(Object.entries(next).some(([name, text]) => text !== String(stored[name] ?? "")));
  };

  const loadLatest = async () => {
    setIsBusy(true);
    await onLoadLatest();
    setMessage(undefined);
    setIsBusy(false);
  };

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = requestSchema.safeParse({ type: ticket.type, ...Object.fromEntries(Object.keys(labels).map((field) => [field, valueOf(field)])) });
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      const form = event.currentTarget;
      requestAnimationFrame(() => form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }

    setMessage(undefined);
    setIsBusy(true);
    try {
      await apiRequest(`/api/tickets/${encodeURIComponent(ticket.id)}/request`, "Koreksi request belum dapat disimpan.", "PATCH", { request: parsed.data, openedVersion: ticket.updatedAt });
      notify(`Isi request ${ticket.id} dikoreksi.`);
      await onLoadLatest();
      onClose();
    } catch (cause) {
      const text = getErrorMessage(cause, "Koreksi request belum dapat disimpan.");
      setMessage(cause instanceof ApiError && cause.status === 409
        ? <>{text} Muat versi terbaru dulu. Isian yang sudah Anda ubah tetap ada.<Button type="button" variant="outline" className="mt-3 mb-1 flex text-foreground" onClick={() => void loadLatest()}>Muat versi terbaru</Button></>
        : text);
      setIsBusy(false);
    }
  };

  return (
    <form noValidate onSubmit={save} aria-label="Koreksi isi request" className="mt-4 grid gap-5 rounded-xl bg-muted p-5 sm:grid-cols-2 sm:p-6">
      <p className="text-[0.9375rem] leading-6 text-muted-foreground sm:col-span-2">Isi sebelumnya tersimpan di riwayat. Requester tidak melihat catatan koreksi ini.</p>
      {Object.entries(labels).map(([field, label]) => {
        const props = { id: `request-${field}`, label, value: valueOf(field), onChange: (value: string) => change(field, value), error: errors[field], required: !OPTIONAL_FIELDS.includes(field) };
        if (LONG_FIELDS.includes(field)) return <div key={field} className="sm:col-span-2"><TextAreaField {...props} /></div>;
        if (CHOICES[field]) return <NativeSelectField key={field} {...props} options={CHOICES[field]} />;
        const isSystem = field === "systemName" || field === "affectedSystem";
        return <TextField key={field} {...props} type={field === "deadline" ? "date" : field === "attachmentUrl" ? "url" : "text"} list={isSystem ? "request-systems" : undefined} />;
      })}
      <datalist id="request-systems">{systemNames.map((name) => <option key={name} value={name} />)}</datalist>
      {message ? <Notice tone="error" className="sm:col-span-2">{message}</Notice> : null}
      <div className="flex flex-wrap gap-3 sm:col-span-2">
        <Button type="submit" disabled={isBusy || !isDirty}>{isBusy ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : null} {isBusy ? "Menyimpan..." : "Simpan koreksi"}</Button>
        <Button type="button" variant="ghost" disabled={isBusy} onClick={onClose}>Batal</Button>
      </div>
    </form>
  );
}
