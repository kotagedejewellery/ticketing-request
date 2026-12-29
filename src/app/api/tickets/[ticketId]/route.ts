import { getActiveSessionUser } from "@/lib/security/session";
import { getTicket, listSystems, listTicketEvents, updateStoredTicket } from "@/lib/infrastructure/sheet-store";
import { getPublicErrorMessage, RuleError, TicketConflictError } from "@/lib/domain/errors";
import { ticketUpdateSchema } from "@/lib/domain/tickets";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ ticketId: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const user = await getActiveSessionUser();
  if (!user) return Response.json({ message: "Silakan login sebagai engineer." }, { status: 401 });

  try {
    const { ticketId } = await context.params;
    const ticket = await getTicket(ticketId);
    if (!ticket) return Response.json({ message: "Tiket tidak ditemukan." }, { status: 404 });
    const [history, systems] = await Promise.all([listTicketEvents(ticketId), listSystems(true)]);
    return Response.json({ ticket, history, systems: systems.map(({ id, name }) => ({ id, name })), canDelete: user.role === "admin" });
  } catch {
    return Response.json({ message: "Detail tiket belum dapat dimuat." }, { status: 503 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getActiveSessionUser();
  if (!user) return Response.json({ message: "Silakan login sebagai engineer." }, { status: 401 });
  const parsed = ticketUpdateSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) return Response.json({ message: "Pembaruan tiket tidak valid." }, { status: 400 });

  try {
    const { ticketId } = await context.params;
    const { openedVersion, ...changes } = parsed.data;
    return Response.json({ ticket: await updateStoredTicket(ticketId, changes, { actorId: user.id, actorName: user.name }, openedVersion) });
  } catch (cause) {
    const status = cause instanceof TicketConflictError ? 409 : cause instanceof RuleError ? 400 : 503;
    return Response.json({ message: getPublicErrorMessage(cause, "Tiket belum dapat diperbarui.") }, { status });
  }
}
