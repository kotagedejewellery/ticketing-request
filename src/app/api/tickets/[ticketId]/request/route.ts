import { getPublicErrorMessage, RuleError, TicketConflictError } from "@/lib/domain/errors";
import { ticketCorrectionSchema } from "@/lib/domain/tickets";
import { correctStoredTicket } from "@/lib/infrastructure/sheet-store";
import { getActiveSessionUser } from "@/lib/security/session";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ ticketId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const user = await getActiveSessionUser();
  if (!user) return Response.json({ message: "Silakan login sebagai engineer." }, { status: 401 });
  const parsed = ticketCorrectionSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) return Response.json({ message: "Koreksi request belum lengkap atau tidak valid." }, { status: 400 });

  try {
    const { ticketId } = await context.params;
    return Response.json({ ticket: await correctStoredTicket(ticketId, parsed.data.request, { actorId: user.id, actorName: user.name }, parsed.data.openedVersion) });
  } catch (cause) {
    const status = cause instanceof TicketConflictError ? 409 : cause instanceof RuleError ? 400 : 503;
    return Response.json({ message: getPublicErrorMessage(cause, "Koreksi request belum dapat disimpan.") }, { status });
  }
}
