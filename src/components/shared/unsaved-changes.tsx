"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";

/** The part of the Navigation API used here; TypeScript does not describe it yet. */
type TraverseEvent = Event & { navigationType: string; destination: { key: string; url: string } };
type NavigationApi = EventTarget & { traverseTo: (key: string) => { committed: Promise<unknown>; finished: Promise<unknown> } };

/** Asks before a link, the Back button, a reload, or a closed tab discards unsaved input. Wrap in-page exits with `guard`. */
export function useUnsavedChanges(hasChanges: boolean) {
  const router = useRouter();
  const [leave, setLeave] = useState<() => void>();
  const isLeaveConfirmed = useRef(false);

  useEffect(() => {
    if (!hasChanges) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    // Capture runs before Next's own link handler, so no link needs to know about the form.
    const onClick = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target || link.origin !== window.location.origin || link.pathname === window.location.pathname) return;
      event.preventDefault();
      event.stopPropagation();
      const path = `${link.pathname}${link.search}${link.hash}`;
      setLeave(() => () => router.push(path));
    };
    // Browsers without this API go back as usual; popstate would fire only after the page has already changed.
    const { navigation } = window as Window & { navigation?: NavigationApi };
    const onNavigate = (event: Event) => {
      const { navigationType, destination } = event as TraverseEvent;
      if (navigationType !== "traverse" || !event.cancelable || isLeaveConfirmed.current) return;
      if (new URL(destination.url).pathname === window.location.pathname) return;
      event.preventDefault();
      setLeave(() => () => {
        isLeaveConfirmed.current = true;
        const { committed, finished } = navigation!.traverseTo(destination.key);
        void Promise.allSettled([committed, finished]).then(() => { isLeaveConfirmed.current = false; });
      });
    };
    navigation?.addEventListener("navigate", onNavigate);
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      navigation?.removeEventListener("navigate", onNavigate);
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [hasChanges, router]);

  return {
    guard: (action: () => void) => { if (hasChanges) setLeave(() => action); else action(); },
    leaveDialog: leave ? <ConfirmDialog title="Tinggalkan tanpa menyimpan?" description="Isian yang belum Anda simpan akan hilang." confirmLabel="Tinggalkan" cancelLabel="Lanjut mengisi" isDestructive onCancel={() => setLeave(undefined)} onConfirm={() => { setLeave(undefined); leave(); }} /> : null,
  };
}
