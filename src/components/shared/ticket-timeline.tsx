import { VerticalTrack } from "@/components/shared/ticket-track";
import type { PublicTicketEvent, TicketEvent } from "@/lib/domain/ticket-events";
import { formatDateTime } from "@/lib/format";

type TimelineEvent = PublicTicketEvent | TicketEvent;

/** Every message sent about the ticket, newest first. */
export function TicketTimeline({ events, createdAt, internal = false }: { events: TimelineEvent[]; createdAt: string; internal?: boolean }) {
  const newestFirst = [...events].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const steps = newestFirst.map((event, index) => ({
    key: event.id,
    title: isInitial(event) ? "Diterima" : getNote(event) ? "Catatan internal" : event.stage ?? event.status,
    meta: `${formatDateTime(event.createdAt)}${internal && "actorName" in event && !isInitial(event) ? `, ${event.actorName}` : ""}`,
    body: <p className="max-w-[65ch] break-words whitespace-pre-wrap">{getNote(event) ?? event.publicProgress}</p>,
    state: index ? "done" as const : "current" as const,
  }));

  if (!events.some(isInitial)) {
    steps.push({ key: "created", title: "Tiket dibuat", meta: formatDateTime(createdAt), body: <p>Riwayat sebelum pembaruan pertama tidak tercatat.</p>, state: steps.length ? "done" : "current" });
  }

  return <VerticalTrack label="Riwayat pembaruan" steps={steps} />;
}

function getNote(event: TimelineEvent) {
  return "note" in event ? event.note : undefined;
}

function isInitial(event: TimelineEvent) {
  return "initial" in event ? event.initial : event.actorId === "system" && !event.previousStatus;
}
