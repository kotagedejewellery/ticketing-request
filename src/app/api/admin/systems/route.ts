import { getPublicErrorMessage } from "@/lib/domain/errors";
import { getActiveSessionUser, rejectNonAdmin } from "@/lib/security/session";
import { createManagedSystem, listSystems } from "@/lib/infrastructure/sheet-store";

export const runtime = "nodejs";

export async function GET() {
  const rejection = rejectNonAdmin(await getActiveSessionUser());
  if (rejection) return rejection;
  try {
    return Response.json({ systems: await listSystems(true) });
  } catch {
    return Response.json({ message: "Daftar sistem belum dapat dimuat." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const rejection = rejectNonAdmin(await getActiveSessionUser());
  if (rejection) return rejection;
  try {
    return Response.json({ system: await createManagedSystem(await request.json()) }, { status: 201 });
  } catch (cause) {
    return Response.json({ message: getPublicErrorMessage(cause, "Sistem belum dapat ditambahkan.") }, { status: 400 });
  }
}
