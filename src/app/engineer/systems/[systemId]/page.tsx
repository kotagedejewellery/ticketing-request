import { redirect } from "next/navigation";

import { SystemDetailWorkspace } from "@/components/admin/systems-workspace";
import { getActiveSessionUser } from "@/lib/security/session";

type PageProps = { params: Promise<{ systemId: string }> };

export default async function SystemDetailPage({ params }: PageProps) {
  const user = await getActiveSessionUser();
  if (!user) redirect("/login");
  const { systemId } = await params;
  return <SystemDetailWorkspace systemId={systemId} isAdmin={user.role === "admin"} />;
}
