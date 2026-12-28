"use client";

import { cn } from "cn";
import { ClipboardListIcon, LayoutDashboardIcon, LoaderCircleIcon, LogOutIcon, ServerIcon, UsersRoundIcon, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useState } from "react";

import { OpenCountProvider, useOpenCount } from "@/components/admin/tickets-data";
import type { EngineerSession } from "@/components/auth/engineer-login-form";
import { Logo } from "@/components/shared/logo";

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
  return <OpenCountProvider><Workspace {...props} /></OpenCountProvider>;
}

function Workspace({ user, children }: EngineerWorkspaceProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [openCount] = useOpenCount();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const items: NavigationItem[] = [
    { href: "/engineer", label: "Ringkasan", icon: LayoutDashboardIcon, exact: true },
    { href: "/engineer/tickets", label: "Tiket", icon: ClipboardListIcon },
    { href: "/engineer/systems", label: "Sistem", icon: ServerIcon },
    ...(user.role === "admin" ? [
      { href: "/engineer/users", label: "Pengguna", icon: UsersRoundIcon },
    ] : []),
  ];

  const logout = async () => {
    setIsLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/");
    router.refresh();
  };

  const logoutButton = (
    <button type="button" aria-label="Keluar" title="Keluar" onClick={() => void logout()} disabled={isLoggingOut} className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-shell-muted transition-colors hover:bg-shell-active hover:text-shell-foreground disabled:opacity-60">
      {isLoggingOut ? <LoaderCircleIcon aria-hidden="true" className="size-[1.125rem] animate-spin" /> : <LogOutIcon aria-hidden="true" className="size-[1.125rem]" />}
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

      <nav aria-label="Navigasi engineer" className="on-shell fixed inset-x-0 bottom-0 z-40 flex bg-shell pb-[env(safe-area-inset-bottom)] lg:hidden">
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
    </div>
  );
}

function isActive(pathname: string, item: NavigationItem) {
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}
