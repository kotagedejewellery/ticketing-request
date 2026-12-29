import { getPublicErrorMessage } from "@/lib/domain/errors";
import { getActiveSessionUser, rejectNonAdmin } from "@/lib/security/session";
import { createEngineerUser, listEngineerUsers } from "@/lib/infrastructure/sheet-store";

export const runtime = "nodejs";

export async function GET() {
  const rejection = rejectNonAdmin(await getActiveSessionUser());
  if (rejection) return rejection;
  try {
    return Response.json({ users: await listEngineerUsers() });
  } catch {
    return Response.json({ message: "Daftar pengguna belum dapat dimuat." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const rejection = rejectNonAdmin(await getActiveSessionUser());
  if (rejection) return rejection;
  try {
    return Response.json({ user: await createEngineerUser(await request.json()) }, { status: 201 });
  } catch (cause) {
    return Response.json({ message: getPublicErrorMessage(cause, "Pengguna belum dapat ditambahkan.") }, { status: 400 });
  }
}
