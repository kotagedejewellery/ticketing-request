import { getPublicErrorMessage } from "@/lib/domain/errors";
import { getActiveSessionUser, rejectNonAdmin } from "@/lib/security/session";
import { deleteManagedSystem, updateManagedSystem } from "@/lib/infrastructure/sheet-store";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ systemId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const rejection = rejectNonAdmin(await getActiveSessionUser());
  if (rejection) return rejection;
  try {
    const { systemId } = await context.params;
    return Response.json({ system: await updateManagedSystem(systemId, await request.json()) });
  } catch (cause) {
    return Response.json({ message: getPublicErrorMessage(cause, "Sistem belum dapat diperbarui.") }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const rejection = rejectNonAdmin(await getActiveSessionUser());
  if (rejection) return rejection;
  try {
    const { systemId } = await context.params;
    await deleteManagedSystem(systemId);
    return Response.json({ deletedSystemId: systemId });
  } catch (cause) {
    return Response.json({ message: getPublicErrorMessage(cause, "Sistem belum dapat dihapus.") }, { status: 400 });
  }
}
