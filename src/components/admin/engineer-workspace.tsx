"use client";

import { cn } from "cn";
import { ClipboardListIcon, LayoutDashboardIcon, LogOutIcon, ServerIcon, UsersRoundIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useState } from "react";

import { OpenCountProvider, useOpenCount } from "@/components/admin/tickets-data";
import { EngineerLoginForm, type EngineerSession } from "@/components/auth/engineer-login-form";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Logo } from "@/components/shared/logo";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ToastProvider } from "@/components/ui/toast";
import { apiRequest, getErrorMessage, useSessionEnded } from "@/lib/api-client";

type EngineerWorkspaceProps = {
  user: EngineerSession;
  children: ReactNode;
};

type NavigationItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
};

export function EngineerWorkspace(props: EngineerWorkspaceProps) {
  return <ToastProvider><OpenCountProvider><Workspace {...props} /></OpenCountProvider></ToastProvider>;
}

function Workspace({ user, children }: EngineerWorkspaceProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [openCount] = useOpenCount();
  const [isLogoutOpen, setIsLogoutOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const items: NavigationItem[] = [
    { href: "/engineer", label: "Ringkasan", icon: LayoutDashboardIcon, exact: true },
    { href: "/engineer/tickets", label: "Tiket", icon: ClipboardListIcon },
    { href: "/engineer/systems", label: "Sistem", icon: ServerIcon },
    ...(user.role === "admin" ? [
      { href: "/engineer/users", label: "Pengguna", icon: UsersRoundIcon },
    ] : []),
  ];

  const logout = async () => {
    setLogoutError("");
    setIsLoggingOut(true);
    try {
      await apiRequest("/api/auth/logout", "Anda belum keluar. Silakan coba lagi.", "POST");
      router.replace("/");
      router.refresh();
    } catch (cause) {
      setLogoutError(getErrorMessage(cause, "Anda belum keluar. Silakan coba lagi."));
      setIsLoggingOut(false);
    }
  };

  const logoutButton = (
    <button type="button" aria-label="Keluar" title="Keluar" onClick={() => { setLogoutError(""); setIsLogoutOpen(true); }} className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-shell-muted transition-colors hover:bg-shell-active hover:text-shell-foreground">
      <LogOutIcon aria-hidden="true" className="size-[1.125rem]" />
    </button>
  );

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[14.75rem_minmax(0,1fr)]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-accent-foreground">Lewati navigasi</a>

      <aside className="on-shell sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-shell px-3.5 pt-6 pb-4 text-shell-foreground lg:flex">
        <Link href="/engineer" aria-label="Internal Request Hub, ringkasan" className="mx-auto mb-6 w-40 shrink-0"><Logo /></Link>
        <nav aria-label="Navigasi engineer" className="grid gap-1">
          {items.map((item) => {
            const active = isActive(pathname, item);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("flex h-11 items-center gap-3 rounded-lg px-3.5 font-medium transition-colors", active ? "bg-shell-active text-shell-foreground" : "text-shell-muted hover:bg-shell-active/60 hover:text-shell-foreground")}>
                <Icon aria-hidden="true" className={cn("size-[1.125rem]", active && "text-accent")} />
                {item.label}
                {item.href === "/engineer/tickets" && openCount ? <span className="ml-auto text-sm font-semibold tabular-nums">{openCount}<span className="sr-only"> tiket terbuka</span></span> : null}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-shell-active pt-4 pl-3.5">
          <p className="min-w-0 text-sm text-shell-muted"><span className="block truncate text-[0.9375rem] font-semibold text-shell-foreground">{user.name}</span>{user.role === "admin" ? "Admin" : "Engineer"}</p>
          {logoutButton}
        </div>
      </aside>

      <header className="on-shell bg-shell pt-[env(safe-area-inset-top)] text-shell-foreground lg:hidden">
        <div className="flex h-16 items-center gap-3 pr-2 pl-5">
          <Link href="/engineer" aria-label="Internal Request Hub, ringkasan"><Logo className="w-[5.25rem]" /></Link>
          <p className="ml-auto truncate text-sm text-shell-muted">{user.name}</p>
          {logoutButton}
        </div>
      </header>

      <main id="main-content" className="mx-auto w-full max-w-[90rem] min-w-0 px-5 pt-7 pb-[calc(7rem+env(safe-area-inset-bottom))] sm:px-8 lg:px-10 lg:py-8">{children}</main>

      <nav aria-label="Navigasi engineer" className="tab-bar on-shell fixed inset-x-0 bottom-0 z-40 flex bg-shell pb-[env(safe-area-inset-bottom)] lg:hidden">
        {items.map((item) => {
          const active = isActive(pathname, item);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={cn("flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[0.8125rem] font-medium", active ? "text-shell-foreground" : "text-shell-muted")}>
              <Icon aria-hidden="true" className={cn("size-5", active && "text-accent")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {isLogoutOpen ? <ConfirmDialog title="Keluar dari akun?" description="Isian yang belum disimpan akan hilang. Anda perlu masuk lagi untuk melanjutkan." confirmLabel="Keluar" isSubmitting={isLoggingOut} error={logoutError} onCancel={() => setIsLogoutOpen(false)} onConfirm={() => void logout()} /> : null}
      <SessionEndedDialog />
    </div>
  );
}

/** Signing in here keeps the page, and whatever was typed on it, in place. */
function SessionEndedDialog() {
  const router = useRouter();
  const { hasEnded, dismiss, restore } = useSessionEnded();

  return (
    <Dialog open={hasEnded} onOpenChange={(open) => { if (!open) dismiss(); }}>
      <DialogContent className="gap-6 p-6">
        <DialogHeader className="pr-10">
          <DialogTitle>Sesi Anda berakhir</DialogTitle>
          <DialogDescription className="text-base leading-6">Masuk lagi untuk melanjutkan. Halaman ini dan isian Anda tetap di tempatnya.</DialogDescription>
        </DialogHeader>
        <EngineerLoginForm submitLabel="Masuk lagi" onSuccess={() => { restore(); router.refresh(); }} />
      </DialogContent>
    </Dialog>
  );
}

function isActive(pathname: string, item: NavigationItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}
