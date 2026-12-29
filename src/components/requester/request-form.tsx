"use client";

import { ArrowLeftIcon, LoaderCircleIcon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { NativeSelectField, TextAreaField, TextField } from "@/components/requester/form-fields";
import { Notice } from "@/components/shared/notice";
import { useUnsavedChanges } from "@/components/shared/unsaved-changes";
import { Button } from "@/components/ui/button";
import {
  bugRequestSchema,
  enhancementRequestSchema,
  newSystemRequestSchema,
  URGENCY_LEVELS,
  WORK_IMPACTS,
  type RequestInput,
} from "@/lib/domain/tickets";

type RequestFormProps = {
  type: RequestInput["type"];
  onBack: () => void;
  onSubmit: (request: RequestInput) => Promise<void>;
};

const formDetails = {
  "new-system": {
    title: "Minta sistem baru",
    description: "Ceritakan kebutuhan Anda dengan bahasa sehari-hari. Tim IT yang menerjemahkannya ke detail teknis.",
    initialValues: {
      type: "new-system",
      requesterName: "",
      division: "",
      needName: "",
      currentProblem: "",
      expectedOutcome: "",
      users: "",
      urgency: "",
      deadline: "",
      attachmentUrl: "",
    },
    schema: newSystemRequestSchema,
  },
  enhancement: {
    title: "Kembangkan sistem yang ada",
    description: "Jelaskan perubahan yang Anda butuhkan pada sistem yang sudah digunakan.",
    initialValues: {
      type: "enhancement",
      requesterName: "",
      division: "",
      systemName: "",
      requestedChange: "",
      reason: "",
      urgency: "",
      attachmentUrl: "",
    },
    schema: enhancementRequestSchema,
  },
  bug: {
    title: "Laporkan kendala",
    description: "Tidak perlu memahami istilah teknis. Ceritakan apa yang Anda lihat dan dampaknya pada pekerjaan.",
    initialValues: {
      type: "bug",
      reporterName: "",
      division: "",
      affectedSystem: "",
      incident: "",
      since: "",
      workImpact: "",
      attachmentUrl: "",
      additionalNotes: "",
    },
    schema: bugRequestSchema,
  },
} as const;

export function RequestForm({ type, onBack, onSubmit }: RequestFormProps) {
  const details = formDetails[type];
  const [values, setValues] = useState<Record<string, string>>(details.initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [systems, setSystems] = useState<string[]>([]);
  const [submissionError, setSubmissionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => titleRef.current?.focus(), []);

  useEffect(() => {
    if (type === "new-system") return;
    fetch("/api/systems")
      .then(async (response) => response.ok ? response.json() as Promise<{ systems: { name: string }[] }> : { systems: [] })
      .then(({ systems: availableSystems }) => setSystems(availableSystems.map((system) => system.name)))
      .catch(() => setSystems([]));
  }, [type]);

  const { guard, leaveDialog } = useUnsavedChanges(Object.entries(details.initialValues).some(([name, initial]) => values[name] !== initial));

  const updateValue = (name: string, value: string) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = details.schema.safeParse(values);

    if (!parsed.success) {
      const nextErrors = Object.fromEntries(
        parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
      );
      setErrors(nextErrors);
      requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    setSubmissionError("");
    setIsSubmitting(true);
    try {
      await onSubmit(parsed.data);
    } catch (error) {
      setSubmissionError(error instanceof Error ? error.message : "Request belum dapat dikirim. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="request-form-title" className="mx-auto w-full max-w-2xl">
      <Button type="button" variant="ghost" onClick={() => guard(onBack)} className="-ml-3 px-3 text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon aria-hidden="true" /> Ganti pilihan
      </Button>
      <h1 ref={titleRef} id="request-form-title" tabIndex={-1} className="mt-3 text-[1.875rem] leading-[1.15] font-semibold tracking-[-0.03em] outline-none sm:text-[2.25rem]">{details.title}</h1>
      <p className="mt-3 leading-7 text-muted-foreground">{details.description}</p>

      <form noValidate onSubmit={submit} className="mt-8 grid gap-10">
        {Object.values(errors).some(Boolean) ? (
          <div ref={errorSummaryRef} tabIndex={-1} className="outline-none">
            <Notice tone="error">Ada isian yang perlu diperbaiki. Pesannya tampil di bawah setiap kolom.</Notice>
          </div>
        ) : null}

        {type === "new-system" ? (
          <NewSystemFields values={values} errors={errors} onChange={updateValue} />
        ) : null}
        {type === "enhancement" ? (
          <EnhancementFields values={values} errors={errors} onChange={updateValue} systems={systems} />
        ) : null}
        {type === "bug" ? <BugFields values={values} errors={errors} onChange={updateValue} systems={systems} /> : null}

        <div className="grid gap-4 border-t pt-6">
          {submissionError ? <Notice tone="error">{submissionError}</Notice> : null}
          <Button type="submit" className="h-12 w-full text-base sm:w-fit sm:px-8" disabled={isSubmitting}>
            {isSubmitting ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : null} {isSubmitting ? "Mengirim request..." : "Kirim request"}
          </Button>
          <p className="text-[0.9375rem] leading-6 text-muted-foreground">Setelah terkirim, Anda mendapat nomor tiket dan tautan untuk memantau progresnya.</p>
        </div>
      </form>
      {leaveDialog}
    </section>
  );
}

type FieldsProps = {
  values: Record<string, string>;
  errors: Record<string, string>;
  onChange: (name: string, value: string) => void;
};

function NewSystemFields({ values, errors, onChange }: FieldsProps) {
  return <>
    <CommonFields values={values} errors={errors} onChange={onChange} nameLabel="Nama" nameKey="requesterName" />
    <FieldGroup title="Kebutuhan Anda">
      <TextField id="needName" label="Nama kebutuhan" required value={values.needName} onChange={(value) => onChange("needName", value)} error={errors.needName} placeholder="Contoh: Portal pengajuan cuti" />
      <TextAreaField id="currentProblem" label="Masalah yang sedang terjadi" required value={values.currentProblem} onChange={(value) => onChange("currentProblem", value)} error={errors.currentProblem} placeholder="Ceritakan proses atau kendala yang dialami saat ini." />
      <TextAreaField id="expectedOutcome" label="Apa yang diharapkan" required value={values.expectedOutcome} onChange={(value) => onChange("expectedOutcome", value)} error={errors.expectedOutcome} placeholder="Hasil seperti apa yang Anda harapkan?" />
      <TextField id="users" label="Siapa yang akan menggunakan" required value={values.users} onChange={(value) => onChange("users", value)} error={errors.users} placeholder="Contoh: Seluruh staf operasional" />
    </FieldGroup>
    <FieldGroup title="Waktu dan lampiran">
      <UrgencyField values={values} errors={errors} onChange={onChange} />
      <TextField id="deadline" label="Deadline" type="date" value={values.deadline} onChange={(value) => onChange("deadline", value)} error={errors.deadline} helper="Isi bila ada tenggat yang perlu diketahui." />
      <TextField id="attachmentUrl" label="Tautan lampiran" type="url" value={values.attachmentUrl} onChange={(value) => onChange("attachmentUrl", value)} error={errors.attachmentUrl} helper="Tautan ke file pendukung, misalnya di Google Drive." placeholder="https://..." />
    </FieldGroup>
  </>;
}

function EnhancementFields({ values, errors, onChange, systems }: FieldsProps & { systems: string[] }) {
  return <>
    <CommonFields values={values} errors={errors} onChange={onChange} nameLabel="Nama" nameKey="requesterName" />
    <FieldGroup title="Perubahan yang diminta">
      <TextField id="systemName" label="Pilih sistem" required value={values.systemName} onChange={(value) => onChange("systemName", value)} error={errors.systemName} list="existing-systems" placeholder="Pilih atau ketik nama sistem" />
      <datalist id="existing-systems">{systems.map((system) => <option key={system} value={system} />)}</datalist>
      <TextAreaField id="requestedChange" label="Apa yang ingin ditambahkan atau diubah" required value={values.requestedChange} onChange={(value) => onChange("requestedChange", value)} error={errors.requestedChange} placeholder="Jelaskan perubahan yang Anda butuhkan." />
      <TextAreaField id="reason" label="Alasan perubahan" required value={values.reason} onChange={(value) => onChange("reason", value)} error={errors.reason} placeholder="Mengapa perubahan ini diperlukan?" />
    </FieldGroup>
    <FieldGroup title="Waktu dan lampiran">
      <UrgencyField values={values} errors={errors} onChange={onChange} />
      <TextField id="attachmentUrl" label="Tautan lampiran" type="url" value={values.attachmentUrl} onChange={(value) => onChange("attachmentUrl", value)} error={errors.attachmentUrl} helper="Tautan ke file pendukung, misalnya di Google Drive." placeholder="https://..." />
    </FieldGroup>
  </>;
}

function BugFields({ values, errors, onChange, systems }: FieldsProps & { systems: string[] }) {
  return <>
    <CommonFields values={values} errors={errors} onChange={onChange} nameLabel="Nama pelapor" nameKey="reporterName" />
    <FieldGroup title="Kendala yang terjadi">
      <TextField id="affectedSystem" label="Sistem yang bermasalah" required value={values.affectedSystem} onChange={(value) => onChange("affectedSystem", value)} error={errors.affectedSystem} list="existing-systems" placeholder="Pilih atau ketik nama sistem" />
      <datalist id="existing-systems">{systems.map((system) => <option key={system} value={system} />)}</datalist>
      <TextAreaField id="incident" label="Apa yang terjadi?" required value={values.incident} onChange={(value) => onChange("incident", value)} error={errors.incident} placeholder="Ceritakan apa yang Anda lihat atau alami." />
      <TextField id="since" label="Sejak kapan?" required value={values.since} onChange={(value) => onChange("since", value)} error={errors.since} placeholder="Contoh: Sejak pagi ini, sekitar pukul 08.30" />
      <NativeSelectField id="workImpact" label="Apakah pekerjaan terhenti?" required options={WORK_IMPACTS} value={values.workImpact} onChange={(value) => onChange("workImpact", value)} error={errors.workImpact} />
    </FieldGroup>
    <FieldGroup title="Bukti dan keterangan">
      <TextField id="attachmentUrl" label="Tautan screenshot / video error" type="url" value={values.attachmentUrl} onChange={(value) => onChange("attachmentUrl", value)} error={errors.attachmentUrl} helper="Sangat membantu bila tersedia." placeholder="https://..." />
      <TextAreaField id="additionalNotes" label="Keterangan tambahan" value={values.additionalNotes} onChange={(value) => onChange("additionalNotes", value)} error={errors.additionalNotes} placeholder="Informasi lain yang mungkin membantu." />
    </FieldGroup>
  </>;
}

function FieldGroup({ title, children }: { title: string; children: ReactNode }) {
  return <fieldset className="grid gap-6"><legend className="section-title mb-4 w-full border-b border-foreground pb-2.5">{title}</legend>{children}</fieldset>;
}

function CommonFields({ values, errors, onChange, nameLabel, nameKey }: FieldsProps & { nameLabel: string; nameKey: string }) {
  return <FieldGroup title="Tentang Anda"><div className="grid gap-6 sm:grid-cols-2">
    <TextField id={nameKey} label={nameLabel} required value={values[nameKey]} onChange={(value) => onChange(nameKey, value)} error={errors[nameKey]} placeholder="Nama lengkap" />
    <TextField id="division" label="Divisi" required value={values.division} onChange={(value) => onChange("division", value)} error={errors.division} placeholder="Contoh: Keuangan" />
  </div></FieldGroup>;
}

function UrgencyField({ values, errors, onChange }: FieldsProps) {
  return <NativeSelectField id="urgency" label="Tingkat urgensi" required options={URGENCY_LEVELS} value={values.urgency} onChange={(value) => onChange("urgency", value)} error={errors.urgency} helper="Pilih berdasarkan dampak dan kebutuhan waktu dari sisi Anda." />;
}
