import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getPublicTicketEvent, getPublicTicketHistory } from "../domain/ticket-events";
import type { RequestInput } from "../domain/tickets";
import { verifyPassword } from "../domain/auth";
import { RuleError } from "../domain/errors";
import { correctStoredTicket, createEngineerUser, createManagedSystem, createStoredTicket, deleteEngineerUser, findEngineerUser, getTicket, getTicketByTrackingToken, listDeletedTickets, listEngineerUsers, listSystems, listTicketEvents, listTickets, setTicketDeleted, updateEngineerUser, updateManagedSystem, updateStoredTicket } from "./sheet-store";

type CellRow = { values: { userEnteredValue: { stringValue: string } }[] };
type BatchRequest = {
  addSheet?: { properties: { title: string } };
  appendCells?: { sheetId: number; rows: CellRow[] };
  updateCells?: { start: { sheetId: number; rowIndex: number }; rows: CellRow[] };
};

/** In-memory stand-in for the Google Sheets API. Tab index doubles as sheetId, so the first tab has sheetId 0. */
const google = vi.hoisted(() => {
  const state = {
    tabs: [] as { title: string; rows: string[][] }[],
    unavailableTab: "",
    loseNextTicketResponse: false,
  };
  const latency = () => new Promise((resolve) => setTimeout(resolve, 1));
  const tab = (range: string) => {
    const found = state.tabs.find(({ title }) => title === range.split("!")[0]);
    if (!found) throw new Error(`Unknown tab: ${range}`);
    return found;
  };
  const assertWritable = (title: string) => {
    if (title === state.unavailableTab) throw new Error(`${title} is unavailable`);
  };
  const loseResponse = () => {
    if (!state.loseNextTicketResponse) return;
    state.loseNextTicketResponse = false;
    throw new Error("Connection lost after commit");
  };
  const cells = (row: CellRow) => row.values.map((cell) => cell.userEnteredValue.stringValue);

  const api = {
    spreadsheets: {
      async get() {
        await latency();
        return { data: { sheets: state.tabs.map(({ title }, sheetId) => ({ properties: { title, sheetId } })) } };
      },
      async batchUpdate({ requestBody }: { requestBody: { requests: BatchRequest[] } }) {
        await latency();
        for (const { appendCells, updateCells } of requestBody.requests) {
          const sheetId = appendCells?.sheetId ?? updateCells?.start.sheetId;
          if (sheetId !== undefined) assertWritable(state.tabs[sheetId].title);
        }
        let wroteCells = false;
        const replies = requestBody.requests.map(({ addSheet, appendCells, updateCells }) => {
          if (addSheet) {
            state.tabs.push({ title: addSheet.properties.title, rows: [] });
            return { addSheet: { properties: { title: addSheet.properties.title, sheetId: state.tabs.length - 1 } } };
          }
          wroteCells = true;
          if (appendCells) state.tabs[appendCells.sheetId].rows.push(...appendCells.rows.map(cells));
          if (updateCells) updateCells.rows.forEach((row, index) => { state.tabs[updateCells.start.sheetId].rows[updateCells.start.rowIndex + index] = cells(row); });
          return {};
        });
        if (wroteCells) loseResponse();
        return { data: { replies } };
      },
      values: {
        async get({ range }: { range: string }) {
          await latency();
          const { rows } = tab(range);
          return { data: { values: structuredClone(range.endsWith("!1:1") ? rows.slice(0, 1) : rows.slice(1)) } };
        },
        async update({ range, requestBody }: { range: string; requestBody: { values: string[][] } }) {
          await latency();
          const target = tab(range);
          assertWritable(target.title);
          target.rows[Number(range.match(/!A(\d+)/)?.[1]) - 1] = requestBody.values[0];
        },
        async append({ range, requestBody }: { range: string; requestBody: { values: string[][] } }) {
          await latency();
          const target = tab(range);
          assertWritable(target.title);
          target.rows.push(...requestBody.values);
          loseResponse();
        },
      },
    },
  };
  return { state, api };
});

vi.mock("googleapis", () => ({
  google: { auth: { JWT: class {} }, sheets: () => google.api },
}));

const request: RequestInput = {
  type: "enhancement",
  requesterName: "Nadia",
  division: "Marketing",
  systemName: "CRM",
  requestedChange: "Tambahkan kolom sumber lead.",
  reason: "Evaluasi kampanye.",
  urgency: "Tinggi",
};
const changes = { status: "Dikerjakan", publicProgress: "Sedang dikerjakan." } as const;
const actor = { actorId: "USR-1", actorName: "Engineer" };

function deleteTicketRow(ticketId: string) {
  const tickets = google.state.tabs.find(({ title }) => title === "Tickets")!;
  tickets.rows = tickets.rows.filter((row) => row[0] !== ticketId);
}

beforeEach(() => {
  google.state.tabs = [];
  google.state.unavailableTab = "";
  google.state.loseNextTicketResponse = false;
  vi.stubEnv("GOOGLE_SHEETS_ID", "test-sheet");
  vi.stubEnv("GOOGLE_SERVICE_ACCOUNT_EMAIL", "test@example.com");
  vi.stubEnv("GOOGLE_PRIVATE_KEY", "test-key");
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-28T03:00:00.000Z") });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("ticket numbers", () => {
  it("gives requests submitted at the same time different numbers", async () => {
    await createStoredTicket(request);

    const tickets = await Promise.all([createStoredTicket(request), createStoredTicket(request), createStoredTicket(request)]);

    expect(tickets.map(({ id }) => id).sort()).toEqual(["IRH-20261228-002", "IRH-20261228-003", "IRH-20261228-004"]);
  });

  it("does not repeat a number after an earlier ticket row is deleted", async () => {
    await createStoredTicket(request);
    await createStoredTicket(request);
    deleteTicketRow("IRH-20261228-001");

    expect((await createStoredTicket(request)).id).toBe("IRH-20261228-003");
  });

  it("does not hand the latest ticket's number to a new ticket after its row is deleted", async () => {
    await createStoredTicket(request);
    await createStoredTicket(request);
    deleteTicketRow("IRH-20261228-002");

    expect((await createStoredTicket(request)).id).toBe("IRH-20261228-003");
  });

  it("starts again at 001 on a new day", async () => {
    await createStoredTicket(request);
    vi.setSystemTime(new Date("2026-12-29T03:00:00.000Z"));

    expect((await createStoredTicket(request)).id).toBe("IRH-20261229-001");
  });

  it("starts the new day at midnight in Jakarta", async () => {
    await createStoredTicket(request);
    vi.setSystemTime(new Date("2026-12-28T16:59:59.000Z"));
    expect((await createStoredTicket(request)).id).toBe("IRH-20261228-002");

    vi.setSystemTime(new Date("2026-12-28T17:00:00.000Z"));
    expect((await createStoredTicket(request)).id).toBe("IRH-20261229-001");
    vi.setSystemTime(new Date("2026-12-29T01:00:00.000Z"));
    expect((await createStoredTicket(request)).id).toBe("IRH-20261229-002");
  });
});

describe("failed saves", () => {
  it("stores no ticket when its history cannot be stored, so a retry does not duplicate it", async () => {
    await createStoredTicket(request);
    google.state.unavailableTab = "TicketEvents";
    await expect(createStoredTicket(request)).rejects.toThrow();
    google.state.unavailableTab = "";
    expect(await listTickets()).toHaveLength(1);

    await createStoredTicket(request);

    expect(await listTickets()).toHaveLength(2);
  });

  it("reports success when the ticket was stored but Google's response was lost", async () => {
    await createStoredTicket(request);
    google.state.loseNextTicketResponse = true;

    const ticket = await createStoredTicket(request);

    expect(ticket.id).toBe("IRH-20261228-002");
    expect(await listTickets()).toHaveLength(2);
  });

  it("keeps the previous ticket state when the history of an update cannot be stored", async () => {
    const { id } = await createStoredTicket(request);
    google.state.unavailableTab = "TicketEvents";

    await expect(updateStoredTicket(id, changes, actor)).rejects.toThrow();

    expect((await listTickets())[0].status).toBe("Baru");
  });

  it("stores an update together with its history", async () => {
    const { id } = await createStoredTicket(request);
    vi.setSystemTime(new Date("2026-12-28T04:00:00.000Z"));

    await updateStoredTicket(id, changes, actor);

    expect(await listTickets()).toMatchObject([{ id, status: "Dikerjakan", publicProgress: "Sedang dikerjakan." }]);
    expect(await listTicketEvents(id)).toContainEqual(expect.objectContaining({ actorId: "USR-1", previousStatus: "Baru", status: "Dikerjakan" }));
  });
});

describe("systems", () => {
  it("keeps systems stored before type and URL existed", async () => {
    google.state.tabs = [{ title: "Systems", rows: [
      ["id", "name", "active", "createdAt", "updatedAt"],
      ["SYS-1", "ERP KGJ Lama", "true", "2026-09-26T00:00:00.000Z", "2026-09-26T00:00:00.000Z"],
    ] }];

    expect(await listSystems()).toMatchObject([{ id: "SYS-1", name: "ERP KGJ Lama", active: true }]);
  });

  it("stores, changes, and clears a system's type and URL", async () => {
    google.state.tabs = [{ title: "Systems", rows: [["id", "name", "active", "createdAt", "updatedAt"]] }];
    const { id } = await createManagedSystem({ name: "TPQ RJI", type: "Akademik", url: "https://tpq.example.com" });
    expect(await listSystems()).toMatchObject([{ type: "Akademik", url: "https://tpq.example.com" }]);

    await updateManagedSystem(id, { active: false });
    expect(await listSystems(true)).toMatchObject([{ active: false, type: "Akademik", url: "https://tpq.example.com" }]);

    await updateManagedSystem(id, { type: "Sistem Akademik", url: "" });
    const [system] = await listSystems(true);
    expect(system.type).toBe("Sistem Akademik");
    expect(system.url).toBeUndefined();
  });

  it("connects a ticket only to a system that exists and keeps the connection on later updates", async () => {
    google.state.tabs = [{ title: "Systems", rows: [["id", "name", "active", "createdAt", "updatedAt"]] }];
    const system = await createManagedSystem({ name: "Safar Gold" });
    const { id } = await createStoredTicket(request);

    await expect(updateStoredTicket(id, { ...changes, systemId: "SYS-UNKNOWN" }, actor)).rejects.toThrow();
    await updateStoredTicket(id, { ...changes, systemId: system.id }, actor);
    await updateStoredTicket(id, changes, actor);

    expect(await listTickets()).toMatchObject([{ id, systemId: system.id }]);
  });

  it("keeps a ticket connected by name when its system is renamed", async () => {
    google.state.tabs = [{ title: "Systems", rows: [["id", "name", "active", "createdAt", "updatedAt"]] }];
    const crm = await createManagedSystem({ name: "crm", type: "CRM" });
    const matched = await createStoredTicket(request);
    const other = await createStoredTicket({ ...request, systemName: "HRIS" });

    await updateManagedSystem(crm.id, { name: "Marketing CRM" });

    expect(await listSystems()).toMatchObject([{ id: crm.id, name: "Marketing CRM", type: "CRM" }]);
    expect(await getTicket(matched.id)).toEqual({ ...matched, systemId: crm.id });
    expect((await getTicket(other.id))?.systemId).toBeUndefined();
  });

  it("changes neither the system nor its tickets when a rename cannot be stored", async () => {
    google.state.tabs = [{ title: "Systems", rows: [["id", "name", "active", "createdAt", "updatedAt"]] }];
    const crm = await createManagedSystem({ name: "CRM" });
    const { id } = await createStoredTicket(request);
    google.state.unavailableTab = "Tickets";

    await expect(updateManagedSystem(crm.id, { name: "Marketing CRM" })).rejects.toThrow();

    expect(await listSystems()).toMatchObject([{ name: "CRM" }]);
    expect((await getTicket(id))?.systemId).toBeUndefined();
  });

  it("refuses a name another system already uses, whatever its capitals", async () => {
    google.state.tabs = [{ title: "Systems", rows: [["id", "name", "active", "createdAt", "updatedAt"]] }];
    await createManagedSystem({ name: "CRM" });
    vi.setSystemTime(new Date("2026-12-28T04:00:00.000Z"));
    const hris = await createManagedSystem({ name: "HRIS" });
    const taken = new RuleError("Nama sistem sudah digunakan.");

    await expect(createManagedSystem({ name: " crm " })).rejects.toThrow(taken);
    await expect(updateManagedSystem(hris.id, { name: "Crm" })).rejects.toThrow(taken);
    await updateManagedSystem(hris.id, { name: "Hris", type: "SDM" });
    expect((await listSystems()).map(({ name }) => name)).toEqual(["CRM", "Hris"]);
  });
});

describe("correcting a request", () => {
  const later = new Date("2026-12-28T04:00:00.000Z");

  it("stores the correction and records the earlier text for engineers only", async () => {
    const opened = await createStoredTicket({ ...request, attachmentUrl: "https://example.com/a" });
    vi.setSystemTime(later);

    await correctStoredTicket(opened.id, { ...request, division: "Penjualan" }, actor, opened.updatedAt);

    const stored = (await getTicket(opened.id))!;
    expect(stored).toMatchObject({ division: "Penjualan", requesterName: "Nadia", status: "Baru", trackingToken: opened.trackingToken, updatedAt: later.toISOString() });
    expect(stored.attachmentUrl).toBeUndefined();
    const history = await listTicketEvents(opened.id);
    expect(history.at(-1)).toMatchObject({ actorName: "Engineer", note: 'Isi request dikoreksi.\nDivisi sebelumnya: "Marketing"\nTautan lampiran sebelumnya: "https://example.com/a"' });
    expect(getPublicTicketHistory(history)).toMatchObject([{ initial: true }]);
  });

  it("refuses another request type, a correction without changes, and an outdated ticket", async () => {
    const opened = await createStoredTicket(request);
    const bug: RequestInput = { type: "bug", reporterName: "Nadia", division: "Marketing", affectedSystem: "CRM", incident: "Error", since: "Tadi", workImpact: "Tidak" };

    await expect(correctStoredTicket(opened.id, bug, actor, opened.updatedAt)).rejects.toThrow(RuleError);
    await expect(correctStoredTicket(opened.id, request, actor, opened.updatedAt)).rejects.toThrow(RuleError);
    vi.setSystemTime(later);
    await updateStoredTicket(opened.id, changes, actor, opened.updatedAt);
    await expect(correctStoredTicket(opened.id, { ...request, division: "Toko" }, actor, opened.updatedAt)).rejects.toThrow("Tiket ini baru diperbarui oleh Engineer.");
  });
});

describe("deleting a ticket", () => {
  it("hides it everywhere, keeps its number, and can be undone", async () => {
    const ticket = await createStoredTicket(request);

    await setTicketDeleted(ticket.id, true, actor);

    expect(await listTickets()).toEqual([]);
    expect(await getTicket(ticket.id)).toBeUndefined();
    expect(await getTicketByTrackingToken(ticket.trackingToken!)).toBeUndefined();
    expect(await listDeletedTickets()).toMatchObject([{ id: ticket.id }]);
    await expect(updateStoredTicket(ticket.id, changes, actor)).rejects.toThrow("Tiket ini sudah dihapus.");
    expect((await createStoredTicket(request)).id).toBe("IRH-20261228-002");

    await setTicketDeleted(ticket.id, false, actor);

    expect(await getTicket(ticket.id)).toEqual(ticket);
    expect(await listDeletedTickets()).toEqual([]);
    const history = await listTicketEvents(ticket.id);
    expect(history.map(({ note }) => note)).toEqual([undefined, "Tiket dihapus.", "Tiket dipulihkan."]);
    expect(getPublicTicketHistory(history)).toHaveLength(1);
  });
});

describe("two engineers updating one ticket", () => {
  const sari = { actorId: "USR-2", actorName: "Sari" };

  it("refuses to overwrite an update made after the ticket was opened, and says whose it was", async () => {
    const opened = await createStoredTicket(request);
    vi.setSystemTime(new Date("2026-12-28T04:00:00.000Z"));
    const latest = await updateStoredTicket(opened.id, { ...changes, publicProgress: "Dari Sari." }, sari, opened.updatedAt);

    await expect(updateStoredTicket(opened.id, changes, actor, opened.updatedAt)).rejects.toThrow("Tiket ini baru diperbarui oleh Sari.");
    expect((await listTickets())[0].publicProgress).toBe("Dari Sari.");

    await updateStoredTicket(opened.id, changes, actor, latest.updatedAt);
    expect((await listTickets())[0].publicProgress).toBe(changes.publicProgress);
  });

  it("accepts only one of two updates sent at the same moment", async () => {
    const opened = await createStoredTicket(request);
    vi.setSystemTime(new Date("2026-12-28T04:00:00.000Z"));

    const results = await Promise.allSettled([
      updateStoredTicket(opened.id, changes, actor, opened.updatedAt),
      updateStoredTicket(opened.id, changes, sari, opened.updatedAt),
    ]);

    expect(results.map(({ status }) => status)).toEqual(["fulfilled", "rejected"]);
  });
});

describe("engineer accounts", () => {
  const budi = { username: "budi", name: "Budi", role: "engineer", password: "password-lama-budi" };

  beforeEach(() => vi.stubEnv("INITIAL_ADMIN_PASSWORD", "password-admin-awal"));

  it("explains why a duplicate username or the last admin's change is refused", async () => {
    await createEngineerUser(budi);
    const admin = (await listEngineerUsers()).find(({ role }) => role === "admin")!;

    await expect(createEngineerUser(budi)).rejects.toThrow(new RuleError("Username sudah digunakan."));
    await expect(updateEngineerUser(admin.id, { active: false })).rejects.toThrow(new RuleError("Minimal satu admin harus aktif."));
    await expect(deleteEngineerUser(admin.id)).rejects.toThrow(RuleError);
  });

  it("replaces the password without touching the rest of the account", async () => {
    const { id } = await createEngineerUser(budi);

    await updateEngineerUser(id, { password: "password-baru-budi" });

    const stored = (await findEngineerUser("budi"))!;
    expect(verifyPassword("password-baru-budi", stored.passwordHash)).toBe(true);
    expect(verifyPassword("password-lama-budi", stored.passwordHash)).toBe(false);
    expect(stored).toMatchObject({ id, name: "Budi", role: "engineer", active: true });
  });
});

describe("ticket history", () => {
  it("records the stage of each update and still reads updates stored before stages existed", async () => {
    google.state.tabs = [{ title: "TicketEvents", rows: [
      ["id", "ticketId", "createdAt", "actorId", "actorName", "previousStatus", "status", "publicProgress", "technicalClassification"],
      ["TEV-OLD", "IRH-20261228-001", "2026-12-28T01:00:00.000Z", "USR-1", "Engineer", "Baru", "Ditinjau", "Sedang ditinjau.", ""],
    ] }];
    const { id } = await createStoredTicket(request);
    vi.setSystemTime(new Date("2026-12-28T04:00:00.000Z"));
    await updateStoredTicket(id, { ...changes, stage: "Testing" }, actor);

    expect((await listTicketEvents("IRH-20261228-001"))).toMatchObject([{ id: "TEV-OLD", status: "Ditinjau" }]);
    expect((await listTicketEvents(id)).map(getPublicTicketEvent).at(-1)).toMatchObject({ status: "Dikerjakan", stage: "Testing" });
    expect(await listTickets()).toMatchObject([{ id, stage: "Testing" }]);
  });

  it("shows requesters that a new ticket was received", async () => {
    const { id } = await createStoredTicket(request);

    const history = (await listTicketEvents(id)).map(getPublicTicketEvent);

    expect(history).toMatchObject([{ status: "Baru", initial: true }]);
  });
});
