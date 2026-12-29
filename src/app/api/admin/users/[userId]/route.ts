import { getPublicErrorMessage } from "@/lib/domain/errors";
import { getActiveSessionUser, rejectNonAdmin } from "@/lib/security/session";
import { deleteEngineerUser, updateEngineerUser } from "@/lib/infrastructure/sheet-store";

export const runtime = "nodejs";

type RouteContext = { params: Promise<{ userId: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const rejection = rejectNonAdmin(await getActiveSessionUser());
  if (rejection) return rejection;

  try {
    const { userId } = await context.params;
    return Response.json({ user: await updateEngineerUser(userId, await request.json()) });
  } catch (cause) {
    return Response.json({ message: getPublicErrorMessage(cause, "Pengguna belum dapat diperbarui.") }, { status: 400 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const currentUser = await getActiveSessionUser();
  const rejection = rejectNonAdmin(currentUser);
  if (rejection) return rejection;

  try {
    const { userId } = await context.params;
    if (userId === currentUser?.id) return Response.json({ message: "Akun yang sedang digunakan tidak dapat dihapus." }, { status: 400 });
    await deleteEngineerUser(userId);
    return Response.json({ deletedUserId: userId });
  } catch (cause) {
    return Response.json({ message: getPublicErrorMessage(cause, "Pengguna belum dapat dihapus.") }, { status: 400 });
  }
}
