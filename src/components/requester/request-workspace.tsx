"use client";

import { cn } from "cn";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { RequestForm } from "@/components/requester/request-form";
import { RequestTypePicker } from "@/components/requester/request-type-picker";
import { CopyLinkButton } from "@/components/shared/copy-link-button";
import { TicketTrack } from "@/components/shared/ticket-track";
import { Button, buttonVariants } from "@/components/ui/button";
import { getTicketTrack } from "@/lib/domain/ticket-track";
import type { RequestInput, Ticket } from "@/lib/domain/tickets";

type CreatedTicket = Ticket & { trackingToken: string };

export function RequestWorkspace() {
  const [selectedType, setSelectedType] = useState<RequestInput["type"]>();
  const [createdTicket, setCreatedTicket] = useState<CreatedTicket>();

  const submitRequest = async (request: RequestInput) => {
    const response = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(request),
    });
    const payload = await response.json().catch(() => undefined) as { ticket?: CreatedTicket; message?: string } | undefined;
    if (!response.ok || !payload?.ticket?.trackingToken) throw new Error(payload?.message ?? "Request belum dapat dikirim. Silakan coba lagi.");
    setCreatedTicket(payload.ticket);
  };

  if (createdTicket) {
    return <Confirmation ticket={createdTicket} onCreateAnother={() => { setCreatedTicket(undefined); setSelectedType(undefined); }} />;
  }

  return selectedType ? (
    <RequestForm type={selectedType} onBack={() => setSelectedType(undefined)} onSubmit={submitRequest} />
  ) : (
    <RequestTypePicker onSelect={setSelectedType} />
  );
}

function Confirmation({ ticket, onCreateAnother }: { ticket: CreatedTicket; onCreateAnother: () => void }) {
  const trackingPath = `/lacak/${ticket.trackingToken}`;
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => titleRef.current?.focus(), []);

  return (
    <section aria-labelledby="confirmation-title" className="mx-auto w-full max-w-3xl">
      <h1 ref={titleRef} id="confirmation-title" tabIndex={-1} className="text-[1.875rem] leading-[1.15] font-semibold tracking-[-0.03em] outline-none sm:text-[2.25rem]">Request Anda sudah kami terima.</h1>
      <p className="mt-3 text-base leading-7 text-muted-foreground sm:text-lg">Nomor tiket Anda <strong className="font-semibold whitespace-nowrap text-foreground tabular-nums">{ticket.id}</strong>.</p>

      <div className="mt-8 rounded-xl bg-accent-soft p-5 sm:p-6">
        <h2 className="section-title">Simpan tautan pelacakan ini</h2>
        <p className="mt-1 leading-6 text-accent-soft-foreground">Tautan ini satu-satunya cara melihat progres request Anda. Salin ke catatan atau chat Anda sendiri.</p>
        <p className="mt-4 rounded-lg bg-background px-3.5 py-2.5 text-[0.9375rem] leading-6 break-all select-all">{`${window.location.origin}${trackingPath}`}</p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <CopyLinkButton path={trackingPath} label="Salin tautan" variant="default" />
          <Link href={trackingPath} className={cn(buttonVariants({ variant: "outline" }))}>Buka halaman pelacakan</Link>
        </div>
      </div>

      <div className="mt-10"><TicketTrack steps={getTicketTrack(ticket)} /></div>
      <p className="mt-6 text-muted-foreground">Berikutnya tim IT meninjau request Anda.</p>
      <Button variant="ghost" className="mt-6 -ml-[1.125rem]" onClick={onCreateAnother}>Buat request lain</Button>
    </section>
  );
}
