"use client";

import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { EngineerLoginForm } from "@/components/auth/engineer-login-form";
import { Logo } from "@/components/shared/logo";

export function LoginWorkspace() {
  const router = useRouter();

  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-background lg:grid-cols-[5fr_7fr] lg:grid-rows-1">
      <div className="flex items-center justify-center bg-shell px-8 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-6 lg:p-12">
        <Logo className="w-36 lg:w-full lg:max-w-80" />
      </div>
      <main className="flex justify-center px-5 py-10 sm:px-8 lg:items-center">
        <section className="w-full max-w-sm" aria-labelledby="login-title">
          <h1 id="login-title" className="page-title">Masuk sebagai engineer</h1>
          <p className="mt-2 leading-6 text-muted-foreground">Gunakan akun yang diberikan admin tim IT.</p>
          <div className="mt-8"><EngineerLoginForm onSuccess={() => router.replace("/engineer")} /></div>
          <p className="mt-8 border-t pt-4 text-[0.9375rem] text-muted-foreground">Ingin mengirim request? Anda tidak perlu masuk.</p>
          <Link href="/" className="inline-flex h-11 items-center gap-2 font-semibold underline-offset-4 hover:underline"><ArrowLeftIcon aria-hidden="true" className="size-[1.125rem]" /> Kembali ke halaman request</Link>
        </section>
      </main>
    </div>
  );
}
