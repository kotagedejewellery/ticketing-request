import { ArrowRightIcon } from "lucide-react";

import { VerticalTrack } from "@/components/shared/ticket-track";
import type { RequestInput } from "@/lib/domain/tickets";

const requestTypes = [
  { type: "new-system" as const, label: "Minta sistem baru", description: "Anda butuh aplikasi yang belum ada.", example: "portal pengajuan cuti" },
  { type: "enhancement" as const, label: "Kembangkan sistem yang ada", description: "Anda ingin menambah atau mengubah fitur.", example: "tambah laporan di ERP" },
  { type: "bug" as const, label: "Laporkan kendala", description: "Sistem bermasalah atau tidak berjalan semestinya.", example: "dashboard tidak menampilkan data" },
];

const nextSteps = [
  { key: "received", title: "Tiket diterima", body: "Anda langsung mendapat nomor tiket dan tautan pelacakan.", state: "current" as const },
  { key: "reviewed", title: "Ditinjau tim IT", body: "Kami menghubungi Anda jika ada yang perlu dipastikan.", state: "upcoming" as const },
  { key: "working", title: "Dikerjakan", body: "Tahapnya bisa Anda lihat kapan saja lewat tautan itu.", state: "upcoming" as const },
  { key: "finished", title: "Selesai", body: "Anda mencoba hasilnya sebelum tiket ditutup.", state: "upcoming" as const },
];

export function RequestTypePicker({ onSelect }: { onSelect: (type: RequestInput["type"]) => void }) {
  return (
    <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-20">
      <section aria-labelledby="request-type-title">
        <h1 id="request-type-title" className="text-[1.875rem] leading-[1.1] font-semibold tracking-[-0.03em] sm:text-[2.625rem]">Apa yang Anda butuhkan?</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground sm:text-lg">Pilih satu. Isi dengan bahasa sehari-hari, tidak perlu istilah teknis.</p>
        <ul className="mt-6 divide-y overflow-hidden rounded-xl border border-input sm:mt-8">
          {requestTypes.map(({ type, label, description, example }) => (
            <li key={type}>
              <button type="button" onClick={() => onSelect(type)} className="group flex w-full cursor-pointer items-center justify-between gap-5 px-5 py-5 text-left transition-colors duration-150 hover:bg-accent-soft focus-visible:bg-accent-soft focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-accent-soft sm:px-6 sm:py-[1.625rem]">
                <span className="min-w-0">
                  <span className="block text-[1.1875rem] leading-snug font-semibold tracking-[-0.015em] sm:text-[1.3125rem]">{label}</span>
                  <span className="mt-1 block leading-6">{description}</span>
                  <span className="mt-0.5 block text-[0.9375rem] leading-6 text-muted-foreground group-hover:text-accent-soft-foreground">Contoh: {example}</span>
                </span>
                <ArrowRightIcon aria-hidden="true" className="size-5 shrink-0 transition-transform duration-200 ease-out group-hover:translate-x-1" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <aside aria-labelledby="next-steps-title" className="lg:pt-2">
        <h2 id="next-steps-title" className="section-title mb-5">Setelah Anda mengirim</h2>
        <VerticalTrack steps={nextSteps} />
        <p className="mt-6 border-t pt-5 text-[0.9375rem] leading-6 text-muted-foreground">Sudah pernah mengirim? Buka tautan pelacakan yang Anda simpan.</p>
      </aside>
    </div>
  );
}
