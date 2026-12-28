import { TICKET_STAGES, type Ticket, type TicketStage, type TicketStatus } from "./tickets";

export type TrackStep = { label: string; state: "done" | "current" | "upcoming"; reachedAt?: string };
type Progress = { status: TicketStatus; stage?: TicketStage };

const FULL_TRACK = ["Diterima", "Ditinjau", ...TICKET_STAGES, "Selesai"];
const SHORT_TRACK = ["Diterima", "Ditinjau", "Dikerjakan", "Selesai"];

/** Steps from received to finished. Empty for a rejected ticket, which has no next step. */
export function getTicketTrack(ticket: Pick<Ticket, "type"> & Progress, history: (Progress & { createdAt: string })[] = []): TrackStep[] {
  // Without a stage, the full track would claim a position nobody has set.
  const labels = ticket.type === "bug" || (ticket.status === "Dikerjakan" && !ticket.stage) ? SHORT_TRACK : FULL_TRACK;
  const current = getStepIndex(labels, ticket);
  if (current < 0) return [];

  return labels.map((label, index) => ({
    label: index === current && isBeforeWork(ticket.status) ? ticket.status : label,
    state: index < current ? "done" : index === current ? "current" : "upcoming",
    reachedAt: index > current ? undefined : history
      .filter((event) => getStepIndex(labels, event) === index)
      .map((event) => event.createdAt)
      .sort()[0],
  }));
}

function getStepIndex(labels: string[], { status, stage }: Progress) {
  if (status === "Baru") return 0;
  if (status === "Ditinjau" || isBeforeWork(status)) return 1;
  return labels.indexOf(status === "Dikerjakan" && labels === FULL_TRACK ? stage ?? "" : status);
}

/** Statuses that sit at the review step but must be shown under their own name. */
function isBeforeWork(status: TicketStatus) {
  return status === "Menunggu Informasi" || status === "Dijadwalkan";
}
