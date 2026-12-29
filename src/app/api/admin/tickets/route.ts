import { listDeletedTickets } from "@/lib/infrastructure/sheet-store";
import { getActiveSessionUser, rejectNonAdmin } from "@/lib/security/session";

export const runtime = "nodejs";

export async function GET() {
  const rejection = rejectNonAdmin(await getActiveSessionUser());
  if (rejection) return rejection;
  try {
    return Response.json({ tickets: await listDeletedTickets() });
  } catch {
    return Response.json({ message: "Tiket yang dihapus belum dapat dimuat." }, { status: 503 });
  }
}
