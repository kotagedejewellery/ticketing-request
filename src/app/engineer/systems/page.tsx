import { redirect } from "next/navigation";

import { SystemsWorkspace } from "@/components/admin/systems-workspace";
import { getActiveSessionUser } from "@/lib/security/session";

export default async function SystemsPage() {
  const user = await getActiveSessionUser();
  if (!user) redirect("/login");
  return <SystemsWorkspace isAdmin={user.role === "admin"} />;
}
