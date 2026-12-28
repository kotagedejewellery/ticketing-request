import Link from "next/link";
import type { ReactNode } from "react";

import { Logo } from "@/components/shared/logo";

export function RequesterShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-accent-foreground">Lewati navigasi</a>
      <header className="on-shell bg-shell pt-[env(safe-area-inset-top)] text-shell-foreground">
        <div className="mx-auto flex h-16 max-w-[84rem] items-center justify-between gap-4 px-5 sm:h-[5.5rem] sm:px-8 lg:px-12">
          <Link href="/" className="flex min-w-0 items-center gap-3 sm:gap-5" aria-label="Internal Request Hub, beranda">
            <Logo className="w-[5.25rem] shrink-0 sm:w-28" />
            <span className="truncate font-semibold sm:text-[1.0625rem]"><span className="hidden sm:inline">Internal </span>Request Hub</span>
          </Link>
          <Link href="/login" className="-mr-2 flex h-11 shrink-0 items-center px-2 text-[0.9375rem] font-medium text-shell-muted transition-colors hover:text-shell-foreground">Masuk<span className="hidden sm:inline">&nbsp;engineer</span></Link>
        </div>
      </header>
      <main id="main-content" className="mx-auto w-full max-w-[84rem] px-5 py-8 pb-[calc(4rem+env(safe-area-inset-bottom))] sm:px-8 sm:py-12 lg:px-12 lg:py-16">{children}</main>
    </div>
  );
}
