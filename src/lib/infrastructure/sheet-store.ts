import { randomBytes } from "node:crypto";

import { google, type sheets_v4 } from "googleapis";

import {
  getInitialAdminPassword,
  hashPassword,
  sanitizeUser,
  userInputSchema,
  userRecordSchema,
  userUpdateSchema,
  type EngineerUser,
  type PublicEngineerUser,
} from "../domain/auth";
import { RuleError, TicketConflictError } from "../domain/errors";
import { createSystem, findTicketSystem, type ManagedSystem, normalizeName, systemInputSchema, systemRecordSchema } from "../domain/systems";
import { createTicketEvent, ticketEventSchema, type TicketEvent, type TicketEventActor } from "../domain/ticket-events";
import {
  changeTicket,
  correctTicket,
  createTicket,
  getRequesterName,
  getSafeExternalUrl,
  getTicketTitle,
  nextTicketSequence,
  ticketRecordSchema,
  type RequestInput,
  type Ticket,
  type TicketChanges,
} from "../domain/tickets";

const TICKET_HEADERS = [
  "id",
  "type",
  "title",
  "requesterName",
  "division",
  "systemName",
  "urgency",
  "status",
  "publicProgress",
  "technicalClassification",
  "trackingToken",
  "createdAt",
  "updatedAt",
  "payload",
] as const;

const LEGACY_TICKET_HEADERS = ["id", "payload"] as const;
const TICKET_EVENT_HEADERS = ["id", "ticketId", "createdAt", "actorId", "actorName", "previousStatus", "status", "publicProgress", "technicalClassification", "stage", "note"] as const;

const TABS = {
  tickets: { title: "Tickets", headers: TICKET_HEADERS },
  ticketEvents: { title: "TicketEvents", headers: TICKET_EVENT_HEADERS },
  systems: { title: "Systems", headers: ["id", "name", "active", "createdAt", "updatedAt", "type", "url"] },
  users: { title: "EngineerUsers", headers: ["id", "username", "name", "role", "active", "passwordHash", "createdAt", "updatedAt"] },
} as const;

type SheetTab = (typeof TABS)[keyof typeof TABS];
type RowWithIndex<T> = { value: T; row: number };

function configuration() {
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!spreadsheetId || !email || !privateKey) {
    throw new Error("Penyimpanan spreadsheet belum dikonfigurasi.");
  }
  return { spreadsheetId, email, privateKey };
}

async function client() {
  const { email, privateKey } = configuration();
  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  return google.sheets({ version: "v4", auth, timeout: 30_000 });
}

async function ensureTab(tab: SheetTab) {
  const sheets = await client();
  const { spreadsheetId } = configuration();
  const metadata = await sheets.spreadsheets.get({ spreadsheetId, fields: "sheets.properties" });
  const existing = metadata.data.sheets?.find((sheet) => sheet.properties?.title === tab.title);
  let sheetId = existing?.properties?.sheetId;
  if (!existing) {
    const created = await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests: [{ addSheet: { properties: { title: tab.title } } }] },
    });
    sheetId = created.data.replies?.[0]?.addSheet?.properties?.sheetId;
  }

  const header = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${tab.title}!1:1` });
  const currentHeaders = header.data.values?.[0] ?? [];
  if (tab === TABS.tickets && currentHeaders.join("|") === LEGACY_TICKET_HEADERS.join("|")) {
    await migrateLegacyTicketRows(sheets, spreadsheetId);
  }
  if (currentHeaders.join("|") !== tab.headers.join("|")) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${tab.title}!A1`,
      valueInputOption: "RAW",
      requestBody: { values: [[...tab.headers]] },
    });
  }
  if (sheetId === undefined || sheetId === null) throw new Error(`Tab ${tab.title} tidak dapat dikenali.`);
  return { sheets, spreadsheetId, sheetId, wasCreated: !existing };
}

async function readRows(tab: SheetTab) {
  const { sheets, spreadsheetId, sheetId, wasCreated } = await ensureTab(tab);
  const response = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${tab.title}!A2:Z` });
  return { rows: response.data.values ?? [], sheetId, wasCreated };
}

async function appendRow(tab: SheetTab, row: string[]) {
  const { sheets, spreadsheetId } = await ensureTab(tab);
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${tab.title}!A:Z`,
    valueInputOption: "RAW",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values: [row] },
  });
}

async function overwriteRow(tab: SheetTab, row: number, values: string[]) {
  const { sheets, spreadsheetId } = await ensureTab(tab);
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${tab.title}!A${row}`,
    valueInputOption: "RAW",
    requestBody: { values: [values] },
  });
}

async function clearRow(tab: SheetTab, row: number) {
  const { sheets, spreadsheetId } = await ensureTab(tab);
  await sheets.spreadsheets.values.clear({
    spreadsheetId,
    range: `${tab.title}!A${row}:Z${row}`,
  });
}

/** Applies every request or none of them, so a ticket is never stored without its history. */
async function writeAtomically(requests: sheets_v4.Schema$Request[]) {
  const sheets = await client();
  const { spreadsheetId } = configuration();
  await sheets.spreadsheets.batchUpdate({ spreadsheetId, requestBody: { requests } });
}

function toCells(row: string[]): sheets_v4.Schema$RowData {
  return { values: row.map((stringValue) => ({ userEnteredValue: { stringValue } })) };
}

export async function listTickets() {
  const { rows } = await readTicketRows();
  return rows
    .map((row) => row.value)
    .filter((ticket) => !ticket.deletedAt)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export async function listDeletedTickets() {
  const { rows } = await readTicketRows();
  return rows
    .flatMap(({ value }) => value.deletedAt ? [{ ...value, deletedAt: value.deletedAt }] : [])
    .sort((left, right) => right.deletedAt.localeCompare(left.deletedAt));
}

export async function getTicket(ticketId: string) {
  return (await listTickets()).find((ticket) => ticket.id === ticketId);
}

export async function getTicketByTrackingToken(trackingToken: string) {
  return (await listTickets()).find((ticket) => ticket.trackingToken === trackingToken);
}

let lastTicketWrite: Promise<unknown> = Promise.resolve();

/** Runs ticket and system writes one at a time, so each reads what the previous one stored. Holds within one app process only. */
function inTicketOrder<T>(write: () => Promise<T>): Promise<T> {
  const result = lastTicketWrite.then(write);
  lastTicketWrite = result.catch(() => undefined);
  return result;
}

/** Each number is stored before the next is chosen. */
export function createStoredTicket(request: RequestInput): Promise<Ticket> {
  return inTicketOrder(() => storeNewTicket(request));
}

async function storeNewTicket(request: RequestInput) {
  const tickets = await readRows(TABS.tickets);
  const events = await readRows(TABS.ticketEvents);
  const usedIds = [...tickets.rows.map((row) => row[0]), ...events.rows.map((row) => row[1])].map(String);
  const now = new Date();
  const trackingToken = randomBytes(24).toString("base64url");
  const ticket = ticketRecordSchema.parse({
    ...createTicket(request, now, nextTicketSequence(usedIds, now)),
    trackingToken,
  });
  const event = createTicketEvent(
    ticket.id,
    { status: ticket.status, publicProgress: ticket.publicProgress, technicalClassification: ticket.technicalClassification },
    { actorId: "system", actorName: "Sistem" },
  );

  try {
    await writeAtomically([
      { appendCells: { sheetId: tickets.sheetId, rows: [toCells(ticketToRow(ticket))], fields: "userEnteredValue" } },
      { appendCells: { sheetId: events.sheetId, rows: [toCells(ticketEventToRow(event))], fields: "userEnteredValue" } },
    ]);
  } catch (cause) {
    // The write may have been stored even though its response was lost.
    const stored = await getTicketByTrackingToken(trackingToken).catch(() => undefined);
    if (!stored) throw cause;
  }
  return ticket;
}

/** With `openedVersion`, refuses to overwrite an update stored after the engineer opened the ticket. */
export function updateStoredTicket(ticketId: string, changes: TicketChanges, actor: TicketEventActor, openedVersion?: string): Promise<Ticket> {
  return inTicketOrder(() => storeTicketUpdate(ticketId, changes, actor, openedVersion));
}

/** Replaces what the requester wrote. Status, tracking link, and system connection stay as they are. */
export function correctStoredTicket(ticketId: string, request: RequestInput, actor: TicketEventActor, openedVersion: string): Promise<Ticket> {
  return inTicketOrder(async () => {
    const { current, sheetId } = await readTicketToChange(ticketId, openedVersion);
    const { ticket, note } = correctTicket(current.value, request);
    return writeTicketChange(current, sheetId, ticket, actor, note);
  });
}

/** Hides a ticket or brings it back. The row stays, so its number is never reused. */
export function setTicketDeleted(ticketId: string, isDeleted: boolean, actor: TicketEventActor): Promise<Ticket> {
  return inTicketOrder(async () => {
    const { rows, sheetId } = await readTicketRows();
    const current = rows.find((row) => row.value.id === ticketId);
    if (!current) throw new RuleError("Tiket tidak ditemukan.");
    if (Boolean(current.value.deletedAt) === isDeleted) return current.value;

    const ticket = { ...current.value, deletedAt: isDeleted ? new Date().toISOString() : undefined };
    return writeTicketChange(current, sheetId, ticket, actor, isDeleted ? "Tiket dihapus." : "Tiket dipulihkan.");
  });
}

async function readTicketToChange(ticketId: string, openedVersion?: string) {
  const { rows, sheetId } = await readTicketRows();
  const current = rows.find((row) => row.value.id === ticketId);
  if (!current) throw new RuleError("Tiket tidak ditemukan.");
  if (current.value.deletedAt) throw new RuleError("Tiket ini sudah dihapus.");
  if (openedVersion && openedVersion !== current.value.updatedAt) {
    const latest = (await listTicketEvents(ticketId)).at(-1);
    throw new TicketConflictError(`Tiket ini baru diperbarui oleh ${latest?.actorName ?? "orang lain"}.`);
  }
  return { current, sheetId };
}

/** Stores the changed ticket together with its history. */
async function writeTicketChange(current: RowWithIndex<Ticket>, sheetId: number, changed: unknown, actor: TicketEventActor, note?: string) {
  const ticket = ticketRecordSchema.parse(changed);
  const event = createTicketEvent(
    ticket.id,
    { status: ticket.status, publicProgress: ticket.publicProgress, technicalClassification: ticket.technicalClassification, stage: ticket.stage, note },
    actor,
    current.value.status,
  );
  const events = await ensureTab(TABS.ticketEvents);
  await writeAtomically([
    replaceRow(sheetId, current.row, ticketToRow(ticket)),
    { appendCells: { sheetId: events.sheetId, rows: [toCells(ticketEventToRow(event))], fields: "userEnteredValue" } },
  ]);
  return ticket;
}

function replaceRow(sheetId: number, row: number, values: string[]): sheets_v4.Schema$Request {
  return { updateCells: { start: { sheetId, rowIndex: row - 1, columnIndex: 0 }, rows: [toCells(values)], fields: "userEnteredValue" } };
}

async function storeTicketUpdate(ticketId: string, changes: TicketChanges, actor: TicketEventActor, openedVersion?: string) {
  const { current, sheetId } = await readTicketToChange(ticketId, openedVersion);
  if (changes.systemId && changes.systemId !== current.value.systemId && !(await listSystems(true)).some((system) => system.id === changes.systemId)) {
    throw new RuleError("Sistem tidak ditemukan.");
  }

  return writeTicketChange(current, sheetId, changeTicket([current.value], ticketId, changes)[0], actor);
}

export async function listTicketEvents(ticketId: string) {
  const { rows } = await readRows(TABS.ticketEvents);
  return rows
    .map((row) => ticketEventSchema.safeParse({
      id: row[0], ticketId: row[1], createdAt: row[2], actorId: row[3], actorName: row[4], previousStatus: row[5] || undefined, status: row[6], publicProgress: row[7], technicalClassification: row[8], stage: row[9], note: row[10],
    }))
    .flatMap((result) => result.success && result.data.ticketId === ticketId ? [result.data] : [])
    .sort((left, right) => left.createdAt.localeCompare(right.createdAt));
}

export async function listSystems(includeInactive = false) {
  const { rows, wasCreated } = await readSystemRows();
  if (!rows.length && wasCreated) {
    const defaults = ["CRM", "POS Outlet", "HRIS"];
    const now = new Date();
    const created = defaults.map((name, index) => createSystem({ name }, new Date(now.getTime() + index)));
    await Promise.all(created.map((system) => appendRow(TABS.systems, systemToRow(system))));
    return includeInactive ? created : created.filter((system) => system.active);
  }
  return rows.map((row) => row.value).filter((system) => includeInactive || system.active).sort((left, right) => left.name.localeCompare(right.name, "id"));
}

export async function createManagedSystem(input: unknown) {
  const system = createSystem(systemInputSchema.parse(input));
  return inTicketOrder(async () => {
    const { rows } = await readSystemRows();
    assertNameIsFree(system, rows);
    await appendRow(TABS.systems, systemToRow(system));
    return system;
  });
}

function assertNameIsFree({ id, name }: Pick<ManagedSystem, "id" | "name">, systems: RowWithIndex<ManagedSystem>[]) {
  if (systems.some(({ value }) => value.id !== id && normalizeName(value.name) === normalizeName(name))) throw new RuleError("Nama sistem sudah digunakan.");
}

export async function updateManagedSystem(systemId: string, input: unknown) {
  const patch = systemInputSchema.partial().extend({ active: systemRecordSchema.shape.active.optional() }).refine((value) => Object.keys(value).length > 0, "Pilih perubahan sistem.").parse(input);
  return inTicketOrder(async () => {
    const { rows, sheetId } = await readSystemRows();
    const current = rows.find((row) => row.value.id === systemId);
    if (!current) throw new RuleError("Sistem tidak ditemukan.");

    const system = systemRecordSchema.parse({ ...current.value, ...patch, updatedAt: new Date().toISOString() });
    if (normalizeName(system.name) === normalizeName(current.value.name)) {
      await overwriteRow(TABS.systems, current.row, systemToRow(system));
      return system;
    }

    assertNameIsFree(system, rows);
    // Tickets connected only by the old name would come loose, so the connection is stored on them first.
    const systems = rows.map(({ value }) => value);
    const tickets = await readTicketRows();
    const matched = tickets.rows.filter(({ value }) => value.systemId === undefined && findTicketSystem(value, systems)?.id === systemId);
    await writeAtomically([
      replaceRow(sheetId, current.row, systemToRow(system)),
      ...matched.map(({ value, row }) => replaceRow(tickets.sheetId, row, ticketToRow({ ...value, systemId }))),
    ]);
    return system;
  });
}

export async function deleteManagedSystem(systemId: string) {
  const { rows } = await readSystemRows();
  const current = rows.find((row) => row.value.id === systemId);
  if (!current) throw new RuleError("Sistem tidak ditemukan.");

  await clearRow(TABS.systems, current.row);
}

export async function listEngineerUsers(): Promise<PublicEngineerUser[]> {
  const rows = await ensureInitialAdmin();
  return rows.map((row) => sanitizeUser(row.value)).sort((left, right) => left.name.localeCompare(right.name, "id"));
}

export async function findEngineerUser(username: string) {
  const rows = await ensureInitialAdmin();
  return rows.find((row) => row.value.username === username.toLowerCase())?.value;
}

export async function createEngineerUser(input: unknown) {
  const values = userInputSchema.parse(input);
  const users = await ensureInitialAdmin();
  if (users.some((user) => user.value.username === values.username)) throw new RuleError("Username sudah digunakan.");

  const now = new Date().toISOString();
  const user = userRecordSchema.parse({
    id: `USR-${Date.now()}`,
    username: values.username,
    name: values.name,
    role: values.role,
    active: true,
    passwordHash: hashPassword(values.password),
    createdAt: now,
    updatedAt: now,
  });
  await appendRow(TABS.users, userToRow(user));
  return sanitizeUser(user);
}

export async function updateEngineerUser(userId: string, input: unknown) {
  const patch = userUpdateSchema.parse(input);
  const users = await ensureInitialAdmin();
  const current = users.find((user) => user.value.id === userId);
  if (!current) throw new RuleError("Pengguna tidak ditemukan.");

  const candidate = userRecordSchema.parse({
    ...current.value,
    ...patch,
    passwordHash: patch.password ? hashPassword(patch.password) : current.value.passwordHash,
    updatedAt: new Date().toISOString(),
  });
  const remainingActiveAdmins = users.filter((user) => {
    const value = user.value.id === userId ? candidate : user.value;
    return value.active && value.role === "admin";
  });
  if (!remainingActiveAdmins.length) throw new RuleError("Minimal satu admin harus aktif.");

  await overwriteRow(TABS.users, current.row, userToRow(candidate));
  return sanitizeUser(candidate);
}

export async function deleteEngineerUser(userId: string) {
  const users = await ensureInitialAdmin();
  const current = users.find((user) => user.value.id === userId);
  if (!current) throw new RuleError("Pengguna tidak ditemukan.");

  const remainingActiveAdmins = users.filter((user) => user.value.id !== userId && user.value.active && user.value.role === "admin");
  if (!remainingActiveAdmins.length) throw new RuleError("Minimal satu admin harus aktif.");

  await clearRow(TABS.users, current.row);
}

async function readTicketRows(): Promise<{ rows: RowWithIndex<Ticket>[]; sheetId: number }> {
  const { rows, sheetId } = await readRows(TABS.tickets);
  return { sheetId, rows: rows.flatMap((row, index) => {
    const result = ticketRecordSchema.safeParse(parseJson(row[TICKET_HEADERS.length - 1] ?? row[1]));
    return result.success ? [{ value: result.data, row: index + 2 }] : [];
  }) };
}

async function readSystemRows(): Promise<{ rows: RowWithIndex<ManagedSystem>[]; sheetId: number; wasCreated: boolean }> {
  const { rows, sheetId, wasCreated } = await readRows(TABS.systems);
  return { sheetId, wasCreated, rows: rows.flatMap((row, index) => {
    const result = systemRecordSchema.safeParse({ id: row[0], name: row[1], active: row[2] === "true", createdAt: row[3], updatedAt: row[4], type: row[5], url: getSafeExternalUrl(row[6]) });
    return result.success ? [{ value: result.data, row: index + 2 }] : [];
  }) };
}

async function ensureInitialAdmin(): Promise<RowWithIndex<EngineerUser>[]> {
  const rows = await readUserRows();
  if (rows.length) return rows;

  const now = new Date().toISOString();
  const admin = userRecordSchema.parse({
    id: "USR-ADMIN",
    username: "admin",
    name: "Administrator Software Engineering",
    role: "admin",
    active: true,
    passwordHash: hashPassword(getInitialAdminPassword()),
    createdAt: now,
    updatedAt: now,
  });
  await appendRow(TABS.users, userToRow(admin));
  return [{ value: admin, row: 2 }];
}

async function readUserRows(): Promise<RowWithIndex<EngineerUser>[]> {
  const { rows } = await readRows(TABS.users);
  return rows.flatMap((row, index) => {
    const result = userRecordSchema.safeParse({
      id: row[0], username: row[1], name: row[2], role: row[3], active: row[4] === "true", passwordHash: row[5], createdAt: row[6], updatedAt: row[7],
    });
    return result.success ? [{ value: result.data, row: index + 2 }] : [];
  });
}

function systemToRow(system: ManagedSystem) {
  return [system.id, system.name, String(system.active), system.createdAt, system.updatedAt, system.type ?? "", system.url ?? ""];
}

function userToRow(user: EngineerUser) {
  return [user.id, user.username, user.name, user.role, String(user.active), user.passwordHash, user.createdAt, user.updatedAt];
}

function ticketToRow(ticket: Ticket) {
  return [
    ticket.id,
    ticket.type,
    getTicketTitle(ticket),
    getRequesterName(ticket),
    ticket.division,
    getTicketSystemName(ticket),
    ticket.type === "bug" ? "" : ticket.urgency,
    ticket.status,
    ticket.publicProgress,
    ticket.technicalClassification ?? "",
    ticket.trackingToken ?? "",
    ticket.createdAt,
    ticket.updatedAt,
    JSON.stringify(ticket),
  ];
}

function ticketEventToRow(event: TicketEvent) {
  return [event.id, event.ticketId, event.createdAt, event.actorId, event.actorName, event.previousStatus ?? "", event.status, event.publicProgress, event.technicalClassification ?? "", event.stage ?? "", event.note ?? ""];
}

function getTicketSystemName(ticket: Ticket) {
  if (ticket.type === "enhancement") return ticket.systemName;
  if (ticket.type === "bug") return ticket.affectedSystem;
  return "";
}

async function migrateLegacyTicketRows(
  sheets: Awaited<ReturnType<typeof client>>,
  spreadsheetId: string,
) {
  const response = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${TABS.tickets.title}!A2:B` });
  const legacyRows = response.data.values ?? [];
  if (!legacyRows.length) return;

  const rows = legacyRows.map((row) => {
    const ticket = ticketRecordSchema.safeParse(parseJson(row[1]));
    if (ticket.success) return ticketToRow(ticket.data);

    return [row[0] ?? "", ...Array(TICKET_HEADERS.length - 2).fill(""), row[1] ?? ""];
  });

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${TABS.tickets.title}!A2`,
    valueInputOption: "RAW",
    requestBody: { values: rows },
  });
}

function parseJson(value: string | undefined) {
  try {
    return value ? JSON.parse(value) : undefined;
  } catch {
    return undefined;
  }
}
