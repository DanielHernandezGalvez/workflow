import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { LABELS } from "@/lib/constants";
import { getClients, getProjects, getUpcomingDates } from "@/lib/queries";
import { requireSession } from "@/lib/session";
import { formatDate } from "@/lib/format";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ filtro?: string }>;
}) {
  const session = await requireSession();
  const { filtro } = await searchParams;
  const [clientRows, projectRows, dateRows] = await Promise.all([
    getClients(session.user.id),
    getProjects(session.user.id),
    getUpcomingDates(session.user.id, 60),
  ]);

  const filtered = clientRows.filter((client) => {
    if (!filtro) return true;
    if (["activo", "pausa", "mantenimiento"].includes(filtro)) {
      return client.status === filtro;
    }
    const clientProjects = projectRows.filter((project) => project.clientId === client.id);
    if (filtro === "ecommerce") {
      return clientProjects.some((project) => project.type === "ecommerce");
    }
    if (filtro === "wordpress") {
      return clientProjects.some((project) =>
        (project.checklist ?? "").toLowerCase().includes("woo") ||
        project.type === "ecommerce" ||
        project.hosting === "cpanel",
      );
    }
    return true;
  });

  return (
    <>
      <AppHeader title="Clientes" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <Link href="/clientes/nuevo" className="btn btn-primary">
          Nuevo cliente
        </Link>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            ["", "Todos"],
            ["activo", "Activos"],
            ["pausa", "Pausa"],
            ["mantenimiento", "Mantenimiento"],
            ["ecommerce", "Ecommerce"],
          ].map(([value, label]) => (
            <Link
              key={value}
              href={value ? `/clientes?filtro=${value}` : "/clientes"}
              className={`btn shrink-0 text-sm ${
                (filtro ?? "") === value ? "btn-primary" : "btn-ghost"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
        {filtered.length === 0 ? (
          <p className="card text-sm text-muted">No hay clientes en este filtro.</p>
        ) : (
          filtered.map((client) => {
            const nextDate = dateRows.find((item) => item.clientId === client.id);
            const clientProjects = projectRows.filter(
              (project) => project.clientId === client.id,
            );
            return (
              <Link key={client.id} href={`/clientes/${client.id}`} className="card block">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold">{client.name}</h2>
                    <p className="text-sm text-muted">
                      {LABELS[client.status]} · {clientProjects.length} proyecto
                      {clientProjects.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  {nextDate ? (
                    <p className="text-right text-xs text-warn">
                      {LABELS[nextDate.kind]}
                      <br />
                      {formatDate(nextDate.occursOn)}
                    </p>
                  ) : null}
                </div>
              </Link>
            );
          })
        )}
      </main>
    </>
  );
}
