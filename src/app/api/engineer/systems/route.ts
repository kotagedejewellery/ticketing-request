import { getSystemOverviews } from "@/lib/domain/systems";
import { listSystems, listTickets } from "@/lib/infrastructure/sheet-store";
import { getActiveSessionUser } from "@/lib/security/session";

export const runtime = "nodejs";

export async function GET() {
  if (!(await getActiveSessionUser())) return Response.json({ message: "Silakan login sebagai engineer." }, { status: 401 });
  try {
    const [systems, tickets] = await Promise.all([listSystems(true), listTickets()]);
    return Response.json({ systems: getSystemOverviews(systems, tickets) });
  } catch {
    return Response.json({ message: "Daftar sistem belum dapat dimuat." }, { status: 503 });
  }
}
