import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { searchAll } from "@/lib/queries";
import { requireSession } from "@/lib/session";

export default async function BuscarPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const session = await requireSession();
  const { q = "" } = await searchParams;
  const results = q.trim()
    ? await searchAll(session.user.id, q.trim())
    : { clientHits: [], projectHits: [], taskHits: [], resourceHits: [] };

  return (
    <>
      <AppHeader title="Buscar" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <form className="flex gap-3">
          <input className="field" name="q" defaultValue={q} placeholder="Cliente, dominio, URL o nota" />
          <button className="btn btn-primary" type="submit">
            Ir
          </button>
        </form>
        {results.clientHits.map((client) => (
          <Link key={client.id} href={`/clientes/${client.id}`} className="card block">
            Cliente · {client.name}
          </Link>
        ))}
        {results.projectHits.map((project) => (
          <Link
            key={project.id}
            href={`/clientes/${project.clientId}`}
            className="card block"
          >
            Proyecto · {project.name}
          </Link>
        ))}
        {results.taskHits.map((task) => (
          <article key={task.id} className="card">
            Tarea · {task.title}
          </article>
        ))}
        {results.resourceHits.map((resource) => (
          <Link
            key={resource.id}
            href={`/clientes/${resource.clientId}?tab=recursos`}
            className="card block"
          >
            Recurso · {resource.title}
          </Link>
        ))}
      </main>
    </>
  );
}
