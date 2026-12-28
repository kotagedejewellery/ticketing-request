import { describe, expect, it } from "vitest";

import { createSystem, getSystemOverviews, systemInputSchema } from "./systems";
import { createTicket, type Ticket } from "./tickets";

const now = new Date("2026-12-28T03:00:00.000Z");
const erp = { ...createSystem({ name: "ERP KGJ Baru" }, now), id: "SYS-ERP" };
const safar = { ...createSystem({ name: "Safar Gold" }, now), id: "SYS-SAFAR" };

function newSystemTicket(changes: Partial<Ticket> = {}) {
  return { ...createTicket({
    type: "new-system", requesterName: "Rina", division: "Operasional", needName: "Sistem antrean kios", currentProblem: "Antrean manual.", expectedOutcome: "Antrean tertib.", users: "Kasir", urgency: "Tinggi",
  }, now, 1), ...changes } as Ticket;
}

function bugTicket(affectedSystem: string, changes: Partial<Ticket> = {}) {
  return { ...createTicket({
    type: "bug", reporterName: "Dimas", division: "Produksi", affectedSystem, incident: "Dashboard tidak terbuka.", since: "Pagi ini", workImpact: "Tidak",
  }, now, 2), ...changes } as Ticket;
}

describe("system management", () => {
  it("normalizes a system name and creates an active option", () => {
    const input = systemInputSchema.parse({ name: "  CRM Nasional  " });
    const system = createSystem(input, new Date("2026-09-26T00:00:00.000Z"));

    expect(system).toMatchObject({ name: "CRM Nasional", active: true });
    expect(system.id).toMatch(/^SYS-/);
  });

  it("accepts an optional type and only http or https production URLs", () => {
    expect(systemInputSchema.parse({ name: "ERP", type: " ERP ", url: "" })).toMatchObject({ type: "ERP", url: undefined });
    expect(systemInputSchema.safeParse({ name: "ERP", url: "javascript:alert(1)" }).success).toBe(false);
  });
});

describe("system overview", () => {
  it("is in development while its new-system ticket is open and running once that ticket is finished", () => {
    const open = newSystemTicket({ systemId: safar.id, status: "Dikerjakan" });
    const finished = { ...open, status: "Selesai" } as Ticket;

    expect(getSystemOverviews([safar], [open])[0]).toMatchObject({ condition: "Dalam pengembangan", activeWork: [{ id: open.id }], pastWork: [] });
    expect(getSystemOverviews([safar], [finished])[0]).toMatchObject({ condition: "Berjalan", activeWork: [], pastWork: [{ id: open.id }] });
  });

  it("stays running while existing features are being fixed", () => {
    expect(getSystemOverviews([erp], [bugTicket("ERP KGJ Baru")])[0]).toMatchObject({ condition: "Berjalan", activeWork: [{ title: "Dashboard tidak terbuka." }] });
  });

  it("connects tickets by the system name the requester typed until an engineer chooses a system", () => {
    const [erpOverview, safarOverview] = getSystemOverviews([erp, safar], [
      bugTicket("  erp kgj baru "),
      bugTicket("ERP KGJ Baru", { id: "IRH-MOVED", systemId: safar.id }),
      bugTicket("ERP KGJ Baru", { id: "IRH-DETACHED", systemId: "" }),
    ]);

    expect(erpOverview.activeWork.map(({ id }) => id)).toEqual(["IRH-20261228-002"]);
    expect(safarOverview.activeWork.map(({ id }) => id)).toEqual(["IRH-MOVED"]);
  });
});
