import { cn } from "cn";

import type { TicketStage, TicketStatus } from "@/lib/domain/tickets";

const statusClasses: Record<TicketStatus, string> = {
  Baru: "bg-foreground text-background",
  Ditinjau: "bg-info-soft text-info",
  "Menunggu Informasi": "bg-warning-soft text-warning",
  Dijadwalkan: "bg-info-soft text-info",
  Dikerjakan: "bg-accent-soft text-accent-soft-foreground",
  Selesai: "bg-success-soft text-success",
  "Ditolak / Dibatalkan": "bg-muted text-muted-foreground",
};

export function TicketStatusBadge({ status, stage }: { status: TicketStatus; stage?: TicketStage }) {
  return <span className={cn("inline-flex min-h-[1.625rem] w-fit items-center rounded-md px-2.5 py-0.5 text-[0.8125rem] leading-tight font-semibold", statusClasses[status])}>{stage ?? status}</span>;
}
