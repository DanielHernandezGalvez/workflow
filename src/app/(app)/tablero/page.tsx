import { redirect } from "next/navigation";
import { ensureWorkspace } from "@/lib/queries";
import { requireSession } from "@/lib/session";

export default async function TableroPage() {
  const session = await requireSession();
  const { databases } = await ensureWorkspace(session.user.id);
  const first = databases[0];
  if (!first) redirect("/espacio");
  redirect(`/bases/${first.id}`);
}
