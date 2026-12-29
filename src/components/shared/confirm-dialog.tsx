"use client";

import { LoaderCircleIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Notice } from "@/components/shared/notice";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

type ConfirmDialogProps = {
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  isDestructive?: boolean;
  isSubmitting?: boolean;
  error?: string;
  onCancel: () => void;
  onConfirm: () => void;
};

/** Render it only while a decision is pending. */
export function ConfirmDialog({ title, description, confirmLabel, cancelLabel = "Batal", isDestructive = false, isSubmitting = false, error, onCancel, onConfirm }: ConfirmDialogProps) {
  return (
    <Dialog open onOpenChange={(open) => { if (!open && !isSubmitting) onCancel(); }}>
      <DialogContent showCloseButton={false} className="gap-5 p-6">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="text-base leading-6">{description}</DialogDescription>
        </DialogHeader>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" disabled={isSubmitting} onClick={onCancel}>{cancelLabel}</Button>
          <Button type="button" variant={isDestructive ? "destructive" : "default"} disabled={isSubmitting} onClick={onConfirm}>{isSubmitting ? <LoaderCircleIcon aria-hidden="true" className="animate-spin" /> : null} {isSubmitting ? "Memproses..." : confirmLabel}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
