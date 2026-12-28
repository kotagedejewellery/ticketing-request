import { describe, expect, it } from "vitest";

import { getTicketTrack } from "./ticket-track";

const current = (steps: ReturnType<typeof getTicketTrack>) => steps.find((step) => step.state === "current")?.label;
const labels = (steps: ReturnType<typeof getTicketTrack>) => steps.map((step) => step.label);

describe("jalur tahap tiket", () => {
  it("menempatkan tahap yang sedang berjalan di antara yang selesai dan yang akan datang", () => {
    const steps = getTicketTrack({ type: "enhancement", status: "Dikerjakan", stage: "Testing" });

    expect(steps.map((step) => `${step.label}: ${step.state}`)).toEqual([
      "Diterima: done",
      "Ditinjau: done",
      "PRD & Aset: done",
      "Inisialisasi: done",
      "Pengembangan: done",
      "Testing: current",
      "UAT: upcoming",
      "Selesai: upcoming",
    ]);
  });

  it("memakai jalur pendek untuk bug dan untuk pekerjaan yang tahapnya belum ditentukan", () => {
    const short = ["Diterima", "Ditinjau", "Dikerjakan", "Selesai"];

    expect(labels(getTicketTrack({ type: "bug", status: "Baru" }))).toEqual(short);
    expect(labels(getTicketTrack({ type: "new-system", status: "Dikerjakan" }))).toEqual(short);
    expect(current(getTicketTrack({ type: "new-system", status: "Dikerjakan" }))).toBe("Dikerjakan");
  });

  it("menyebut status sebenarnya saat menunggu informasi atau dijadwalkan", () => {
    expect(current(getTicketTrack({ type: "bug", status: "Menunggu Informasi" }))).toBe("Menunggu Informasi");
    expect(current(getTicketTrack({ type: "new-system", status: "Dijadwalkan" }))).toBe("Dijadwalkan");
  });

  it("berakhir di Selesai, dan tidak punya jalur bila ditolak", () => {
    expect(current(getTicketTrack({ type: "bug", status: "Selesai" }))).toBe("Selesai");
    expect(getTicketTrack({ type: "bug", status: "Ditolak / Dibatalkan" })).toEqual([]);
  });

  it("memberi tanggal pertama kali langkah dicapai, tanpa mengarang tanggal langkah yang dilewati", () => {
    const steps = getTicketTrack({ type: "enhancement", status: "Dikerjakan", stage: "Pengembangan" }, [
      { status: "Baru", createdAt: "2026-12-20T01:00:00.000Z" },
      { status: "Dikerjakan", stage: "Pengembangan", createdAt: "2026-12-22T01:00:00.000Z" },
      { status: "Dikerjakan", stage: "Pengembangan", createdAt: "2026-12-24T01:00:00.000Z" },
    ]);

    expect(steps.map((step) => step.reachedAt)).toEqual([
      "2026-12-20T01:00:00.000Z", undefined, undefined, undefined, "2026-12-22T01:00:00.000Z", undefined, undefined, undefined,
    ]);
  });
});
