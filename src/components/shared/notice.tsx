import { cn } from "cn";
import { CircleAlertIcon, CircleCheckIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

export function Notice({ tone, className, onRetry, children }: { tone: "error" | "success"; className?: string; onRetry?: () => void; children: ReactNode }) {
  const Icon = tone === "error" ? CircleAlertIcon : CircleCheckIcon;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-2.5 rounded-lg px-4 py-3 text-[0.9375rem] leading-6", tone === "error" ? "bg-destructive-soft text-destructive" : "bg-success-soft text-success", className)}
    >
      <Icon aria-hidden="true" className="mt-[0.1875rem] size-[1.125rem] shrink-0" />
      <div className="min-w-0">
        {children}
        {onRetry ? <Button type="button" variant="outline" className="mt-3 mb-1 flex text-foreground" onClick={onRetry}>Coba lagi</Button> : null}
      </div>
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div role="status" className={cn("border-b", children ? "py-8" : "px-1 py-5 sm:px-3")}>
      <p className={children ? "font-semibold" : "text-muted-foreground"}>{title}</p>
      {children ? <p className="mt-1 text-[0.9375rem] text-muted-foreground">{children}</p> : null}
    </div>
  );
}

/** Placeholder rows with the height of the list that replaces them. */
export function RowsSkeleton({ label, rows = 5, className }: { label: string; rows?: number; className?: string }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} aria-hidden="true" className="flex h-16 items-center gap-6 border-b px-3">
          <span className="h-3.5 w-2/5 animate-pulse rounded-sm bg-border" />
          <span className="h-3.5 w-1/5 animate-pulse rounded-sm bg-muted" />
          <span className="ml-auto h-6 w-24 animate-pulse rounded-md bg-muted" />
        </div>
      ))}
    </div>
  );
}
