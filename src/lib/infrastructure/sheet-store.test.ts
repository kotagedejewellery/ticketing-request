import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getPublicTicketEvent } from "../domain/ticket-events";
import type { RequestInput } from "../domain/tickets";
import { createManagedSystem, createStoredTicket, listSystems, listTicketEvents, listTickets, updateManagedSystem, updateStoredTicket } from "./sheet-store";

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
