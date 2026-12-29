import { z } from "zod";

import { RuleError } from "./errors";


const requiredText = (message: string) => z.string().trim().min(1, message);
export const optionalText = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().min(1).optional(),
);
export const optionalHttpUrl = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.url("Masukkan tautan yang valid.")
    .refine((value) => getSafeExternalUrl(value) !== undefined, "Gunakan tautan http atau https.")
    .optional(),
);

export const URGENCY_LEVELS = ["Rendah", "Sedang", "Tinggi", "Mendesak"] as const;
export const WORK_IMPACTS = [
  "Tidak",
  "Sebagian terganggu",
  "Tidak bisa bekerja sama sekali",
] as const;
export const TICKET_STATUSES = [
  "Baru",
  "Ditinjau",
  "Menunggu Informasi",
  "Dijadwalkan",
  "Dikerjakan",
  "Selesai",
  "Ditolak / Dibatalkan",
] as const;
/** Stages of the IT division's development scheme that happen while a ticket is "Dikerjakan". */
export const TICKET_STAGES = ["PRD & Aset", "Inisialisasi", "Pengembangan", "Testing", "UAT"] as const;
const CLOSED_STATUSES: readonly string[] = ["Selesai", "Ditolak / Dibatalkan"];

export const newSystemRequestSchema = z.object({
  type: z.literal("new-system"),
  requesterName: requiredText("Masukkan nama Anda."),
  division: requiredText("Masukkan divisi Anda."),
  needName: requiredText("Tuliskan nama kebutuhan sistem."),
  currentProblem: requiredText("Ceritakan masalah yang sedang terjadi."),
  expectedOutcome: requiredText("Ceritakan hasil yang Anda harapkan."),
  users: requiredText("Jelaskan siapa yang akan menggunakan sistem."),
  urgency: z.enum(URGENCY_LEVELS, { message: "Pilih tingkat urgensi." }),
  deadline: optionalText,
  attachmentUrl: optionalHttpUrl,
});

export const enhancementRequestSchema = z.object({
  type: z.literal("enhancement"),
  requesterName: requiredText("Masukkan nama Anda."),
  division: requiredText("Masukkan divisi Anda."),
  systemName: requiredText("Pilih atau tuliskan sistem yang ingin dikembangkan."),
  requestedChange: requiredText("Jelaskan perubahan yang Anda inginkan."),
  reason: requiredText("Jelaskan alasan perubahan."),
  urgency: z.enum(URGENCY_LEVELS, { message: "Pilih tingkat urgensi." }),
  attachmentUrl: optionalHttpUrl,
});

export const bugRequestSchema = z.object({
  type: z.literal("bug"),
  reporterName: requiredText("Masukkan nama pelapor."),
  division: requiredText("Masukkan divisi Anda."),
  affectedSystem: requiredText("Masukkan sistem yang bermasalah."),
  incident: requiredText("Ceritakan apa yang terjadi."),
  since: requiredText("Jelaskan sejak kapan masalah terjadi."),
  workImpact: z.enum(WORK_IMPACTS, { message: "Pilih dampak terhadap pekerjaan." }),
  attachmentUrl: optionalHttpUrl,
  additionalNotes: optionalText,
});

export const requestSchema = z.discriminatedUnion("type", [
  newSystemRequestSchema,
  enhancementRequestSchema,
  bugRequestSchema,
]);

export type RequestInput = z.infer<typeof requestSchema>;
export type TicketStatus = (typeof TICKET_STATUSES)[number];
export type TicketStage = (typeof TICKET_STAGES)[number];
export const optionalStage = z.preprocess((value) => (value === "" ? undefined : value), z.enum(TICKET_STAGES).optional());
export const trackingTokenSchema = z.string().min(24).max(128);
/** Absent: match by the name the requester typed. Empty: an engineer detached the ticket from every system. */
const systemId = z.string().optional();
const ticketMetadataSchema = z.object({
  id: z.string().min(1),
  systemId,
  trackingToken: trackingTokenSchema.optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  status: z.enum(TICKET_STATUSES),
  stage: optionalStage,
  publicProgress: requiredText("Progres requester wajib diisi."),
  technicalClassification: optionalText,
  /** Present: an admin deleted the ticket. It stays stored so it can be restored. */
  deletedAt: z.string().datetime().optional(),
});

export const ticketRecordSchema = z.discriminatedUnion("type", [
  newSystemRequestSchema.extend(ticketMetadataSchema.shape),
  enhancementRequestSchema.extend(ticketMetadataSchema.shape),
  bugRequestSchema.extend(ticketMetadataSchema.shape),
]);

export type Ticket = z.infer<typeof ticketRecordSchema>;
export type PublicTicket = Pick<Ticket, "id" | "type" | "status" | "stage" | "publicProgress" | "createdAt" | "updatedAt"> & { title: string };

export const ticketChangesSchema = z.object({
  systemId,
  status: z.enum(TICKET_STATUSES),
  stage: optionalStage,
  publicProgress: requiredText("Progres requester wajib diisi."),
  technicalClassification: optionalText,
});

export type TicketChanges = z.infer<typeof ticketChangesSchema>;

/** `openedVersion` is the ticket's `updatedAt` when the engineer opened it. */
export const ticketUpdateSchema = ticketChangesSchema.extend({ openedVersion: z.string().datetime().optional() });

export const ticketCorrectionSchema = z.object({ request: requestSchema, openedVersion: z.string().datetime() });

/** The requester's fields as engineers see them named, in form order. */
export const REQUEST_FIELD_LABELS = {
  "new-system": {
    requesterName: "Nama requester",
    division: "Divisi",
    needName: "Nama kebutuhan",
    currentProblem: "Masalah",
    expectedOutcome: "Harapan",
    users: "Pengguna",
    urgency: "Urgensi",
    deadline: "Deadline",
    attachmentUrl: "Tautan lampiran",
  },
  enhancement: {
    requesterName: "Nama requester",
    division: "Divisi",
    systemName: "Sistem",
    requestedChange: "Perubahan",
    reason: "Alasan",
    urgency: "Urgensi",
    attachmentUrl: "Tautan lampiran",
  },
  bug: {
    reporterName: "Nama pelapor",
    division: "Divisi",
    affectedSystem: "Sistem",
    incident: "Kejadian",
    since: "Sejak",
    workImpact: "Dampak kerja",
    additionalNotes: "Keterangan",
    attachmentUrl: "Tautan lampiran",
  },
} as const satisfies { [T in RequestInput["type"]]: Record<Exclude<keyof Extract<RequestInput, { type: T }>, "type">, string> };

export const REQUEST_TYPE_LABELS = {
  "new-system": "Sistem Baru",
  enhancement: "Pengembangan",
  bug: "Error / Bug",
} as const;

export function createTicket(
  request: RequestInput,
  now = new Date(),
  sequence = 1,
): Ticket {
  const id = formatTicketId(now, sequence);
  const createdAt = now.toISOString();

  return {
    ...request,
    id,
    createdAt,
    updatedAt: createdAt,
    status: "Baru",
    publicProgress: "Tiket Anda telah diterima dan akan segera ditinjau oleh tim engineer.",
  };
}

export function formatTicketId(date: Date, sequence: number) {
  // Jakarta is always UTC+7, whatever time zone the server runs in.
  const day = new Date(date.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10).replaceAll("-", "");
  const serial = String(sequence).padStart(3, "0");
  return `IRH-${day}-${serial}`;
}

/** Continues from the highest number used that day, so a deleted ticket never frees its number. */
export function nextTicketSequence(usedIds: string[], date: Date) {
  const prefix = formatTicketId(date, 0).slice(0, -3);
  const used = usedIds.filter((id) => id.startsWith(prefix)).map((id) => Number(id.slice(prefix.length))).filter(Number.isInteger);
  return Math.max(0, ...used) + 1;
}

/** Replaces the requester's fields only. The note lists what each changed field said before. */
export function correctTicket(ticket: Ticket, request: RequestInput, updatedAt = new Date()) {
  if (request.type !== ticket.type) throw new RuleError("Jenis request tidak dapat diganti.");

  const before: Record<string, unknown> = ticket;
  const after: Record<string, unknown> = request;
  const changed = Object.entries(REQUEST_FIELD_LABELS[ticket.type]).filter(([field]) => before[field] !== after[field]);
  if (!changed.length) throw new RuleError("Belum ada isian yang diubah.");

  return {
    ticket: { ...ticket, ...Object.fromEntries(changed.map(([field]) => [field, after[field]])), updatedAt: updatedAt.toISOString() },
    note: ["Isi request dikoreksi.", ...changed.map(([field, label]) => `${label} sebelumnya: ${before[field] ? `"${before[field]}"` : "kosong"}`)].join("\n"),
  };
}

export function getTicketTitle(ticket: Ticket) {
  if (ticket.type === "new-system") return ticket.needName;
  if (ticket.type === "enhancement") return ticket.systemName;
  return ticket.affectedSystem;
}

export function canHaveStage(type: Ticket["type"], status: TicketStatus) {
  return type !== "bug" && status === "Dikerjakan";
}

export function isTicketOpen(ticket: Ticket) {
  return !CLOSED_STATUSES.includes(ticket.status);
}

export function getRequesterName(ticket: Ticket) {
  return ticket.type === "bug" ? ticket.reporterName : ticket.requesterName;
}

export function getTicketSummary(ticket: Ticket) {
  if (ticket.type === "new-system") return ticket.currentProblem;
  if (ticket.type === "enhancement") return ticket.requestedChange;
  return ticket.incident;
}

const HEADLINE_LENGTH = 90;

/** What the requester asked for, short enough for a heading or a list row. */
export function getTicketHeadline(ticket: Ticket) {
  if (ticket.type === "new-system") return ticket.needName;
  const text = getTicketSummary(ticket).replace(/\s+/g, " ").trim();
  if (text.length <= HEADLINE_LENGTH) return text.replace(/\.$/, "");
  return `${text.slice(0, HEADLINE_LENGTH).replace(/\s+\S*$/, "")}…`;
}

export function getPublicTicket(ticket: Ticket): PublicTicket {
  return {
    id: ticket.id,
    type: ticket.type,
    title: getTicketHeadline(ticket),
    status: ticket.status,
    stage: ticket.stage,
    publicProgress: ticket.publicProgress,
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
  };
}

export function getSafeExternalUrl(value?: string) {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? value : undefined;
  } catch {
    return undefined;
  }
}

export function changeTicket(
  tickets: Ticket[],
  ticketId: string,
  changes: TicketChanges,
  updatedAt = new Date(),
) {
  return tickets.map((ticket) => {
    if (ticket.id !== ticketId) return ticket;
    const changed = { ...ticket, ...changes, updatedAt: updatedAt.toISOString() };
    return canHaveStage(changed.type, changed.status) ? changed : { ...changed, stage: undefined };
  });
}
