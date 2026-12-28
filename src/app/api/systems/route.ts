import { listSystems } from "@/lib/infrastructure/sheet-store";

export const runtime = "nodejs";

export async function GET() {
  try {
    const systems = (await listSystems()).map(({ id, name, active, createdAt, updatedAt }) => ({ id, name, active, createdAt, updatedAt }));
    return Response.json({ systems });
  } catch {
    return Response.json({ message: "Daftar sistem belum dapat dimuat." }, { status: 503 });
  }
}
