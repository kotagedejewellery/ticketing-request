import { z } from "zod";

import { optionalStage, TICKET_STATUSES } from "./tickets";

const optionalText = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().min(1).optional(),
);

export const ticketEventSchema = z.object({
  id: z.string().min(1),
  ticketId: z.string().min(1),
  createdAt: z.string().datetime(),
  actorId: z.string().min(1),
  actorName: z.string().trim().min(1),
  previousStatus: z.enum(TICKET_STATUSES).optional(),
  status: z.enum(TICKET_STATUSES),
  stage: optionalStage,
  publicProgress: z.string().trim().min(1),
  technicalClassification: optionalText,
  /** Internal: a correction, deletion, or restore. Requesters never see an event that has one. */
  note: optionalText,
});

export type TicketEvent = z.infer<typeof ticketEventSchema>;
export type TicketEventActor = Pick<TicketEvent, "actorId" | "actorName">;
export type PublicTicketEvent = Pick<TicketEvent, "id" | "createdAt" | "status" | "stage" | "publicProgress"> & { initial: boolean };

export function createTicketEvent(
  ticketId: string,
  changes: Pick<TicketEvent, "status" | "stage" | "publicProgress" | "technicalClassification" | "note">,
  actor: TicketEventActor,
  previousStatus?: TicketEvent["status"],
  now = new Date(),
): TicketEvent {
  return ticketEventSchema.parse({
    id: `TEV-${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
    ticketId,
    createdAt: now.toISOString(),
    ...actor,
    previousStatus,
    ...changes,
  });
}

export function getPublicTicketHistory(events: TicketEvent[]) {
  return events.filter((event) => !event.note).map(getPublicTicketEvent);
}

export function getPublicTicketEvent(event: TicketEvent): PublicTicketEvent {
  return {
    id: event.id,
    createdAt: event.createdAt,
    status: event.status,
    stage: event.stage,
    publicProgress: event.publicProgress,
    initial: event.actorId === "system" && !event.previousStatus,
  };
}
