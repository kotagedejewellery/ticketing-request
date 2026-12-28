import { cn } from "cn";
import type { ReactNode } from "react";

import type { TrackStep } from "@/lib/domain/ticket-track";

type StepState = TrackStep["state"];

function Marker({ state, className }: { state: StepState; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative z-10 block shrink-0 rotate-45 border-2",
        state === "current" ? "track-current size-4 border-foreground bg-accent" : "size-3",
        state === "done" && "border-foreground bg-foreground",
        state === "upcoming" && "border-track bg-background",
        className,
      )}
    />
  );
}

/** Full track with labels. Falls back to the short summary where eight labels do not fit. */
export function TicketTrack({ steps }: { steps: TrackStep[] }) {
  if (!steps.length) return null;
  return (
    <div className="@container">
      <ol aria-label="Jalur tiket" className="hidden @min-[46rem]:flex">
        {steps.map((step, index) => (
          <li key={step.label} aria-current={step.state === "current" ? "step" : undefined} className="relative flex min-w-0 flex-1 flex-col items-center gap-3 text-center text-sm leading-tight">
            {index ? <span aria-hidden="true" className={cn("absolute top-[0.5625rem] right-1/2 h-0.5 w-full", step.state === "upcoming" ? "bg-track/60" : "bg-foreground")} /> : null}
            <span className="flex h-5 items-center"><Marker state={step.state} className={step.state === "current" ? "size-[1.125rem]" : undefined} /></span>
            <span className={cn(step.state === "current" ? "font-bold" : step.state === "upcoming" ? "text-muted-foreground" : undefined)}>{step.label}{step.state === "done" ? <span className="sr-only">, selesai</span> : null}</span>
          </li>
        ))}
      </ol>
      <div className="grid gap-3 @min-[46rem]:hidden">
        <TicketTrackMini steps={steps} />
        <p className="text-[0.9375rem]"><span className="font-bold">{steps.find(({ state }) => state === "current")?.label}</span><span className="text-muted-foreground">, langkah {steps.findIndex(({ state }) => state === "current") + 1} dari {steps.length}</span></p>
      </div>
    </div>
  );
}

export function TicketTrackMini({ steps }: { steps: TrackStep[] }) {
  const current = steps.findIndex(({ state }) => state === "current");
  if (current < 0) return null;
  return (
    <span role="img" aria-label={`${steps[current].label}, langkah ${current + 1} dari ${steps.length}`} className="flex w-full items-center px-1">
      {steps.map((step, index) => (
        <span key={step.label} className={cn("flex items-center", index && "flex-1")}>
          {index ? <span className={cn("h-0.5 min-w-2 flex-1", step.state === "upcoming" ? "bg-track/60" : "bg-foreground")} /> : null}
          <Marker state={step.state} className={step.state === "current" ? "size-3.5" : "size-2.5"} />
        </span>
      ))}
    </span>
  );
}

export type VerticalStep = { key: string; title: ReactNode; meta?: ReactNode; body?: ReactNode; state: StepState };

/** Vertical track, shared by the requester's journey, the ticket history, and the home page. */
export function VerticalTrack({ steps, label, dense = false }: { steps: VerticalStep[]; label?: string; dense?: boolean }) {
  return (
    <ol aria-label={label}>
      {steps.map((step, index) => (
        <li key={step.key} aria-current={step.state === "current" ? "step" : undefined} className={cn("relative flex gap-4 last:pb-0", dense ? "pb-4" : "pb-6")}>
          {index < steps.length - 1 ? <span aria-hidden="true" className={cn("absolute top-3 -bottom-3 left-[0.5625rem] w-0.5", steps[index + 1].state === "upcoming" ? "bg-track/60" : "bg-foreground")} /> : null}
          <span className="flex h-6 w-5 shrink-0 items-center justify-center"><Marker state={step.state} /></span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <p className={cn("leading-6", step.state === "current" ? "font-bold" : step.state === "upcoming" ? "text-muted-foreground" : "font-medium")}>{step.title}</p>
              {step.meta ? <p className="text-sm leading-6 text-muted-foreground tabular-nums">{step.meta}</p> : null}
            </div>
            {step.body ? <div className="mt-0.5 text-[0.9375rem] leading-6 text-muted-foreground">{step.body}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
