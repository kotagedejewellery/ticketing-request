import { z } from "zod";

import { getPublicErrorMessage, RuleError } from "@/lib/domain/errors";
import { setTicketDeleted } from "@/lib/infrastructure/sheet-store";
import { getActiveSessionUser, rejectNonAdmin } from "@/lib/security/session";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ ticketId: string }> };

const deletionSchema = z.object({ deleted: z.boolean() });

/** Deletes a ticket or restores it. */
export async function PATCH(request: Request, context: RouteContext) {
  const user = await getActiveSessionUser();
  const rejection = rejectNonAdmin(user);
  if (rejection || !user) return rejection;
  const parsed = deletionSchema.safeParse(await request.json().catch(() => undefined));
  if (!parsed.success) return Response.json({ message: "Permintaan tidak valid." }, { status: 400 });

  try {
    const { ticketId } = await context.params;
    const ticket = await setTicketDeleted(ticketId, parsed.data.deleted, { actorId: user.id, actorName: user.name });
    return Response.json({ ticket });
  } catch (cause) {
    return Response.json({ message: getPublicErrorMessage(cause, "Tiket belum dapat diproses.") }, { status: cause instanceof RuleError ? 400 : 503 });
  }
}
