import Link from "next/link";
import { createDatabaseAction, createPageAction } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { ensureWorkspace } from "@/lib/queries";
import { requireSession } from "@/lib/session";

export default async function EspacioPage() {
  const session = await requireSession();
  const { pages, databases } = await ensureWorkspace(session.user.id);

  return (
    <>
      <AppHeader title="Espacio" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <section className="space-y-2">
          <h2 className="font-semibold">Páginas</h2>
          {pages.map((page) => (
            <Link key={page.id} href={`/espacio/${page.id}`} className="card block">
              <p className="font-semibold">
                {page.icon ? `${page.icon} ` : ""}
                {page.title}
              </p>
              {page.notes ? (
                <p className="text-sm text-muted">{page.notes}</p>
              ) : null}
            </Link>
          ))}
        </section>

        <section className="space-y-2">
          <h2 className="font-semibold">Bases</h2>
          {databases.map((database) => (
            <Link
              key={database.id}
              href={`/bases/${database.id}`}
              className="card block font-semibold"
            >
              {database.name}
            </Link>
          ))}
        </section>

        <ActionForm
          action={createPageAction}
          successMessage="Página creada."
          className="card space-y-4"
          skeletonRows={3}
        >
          <h2 className="font-semibold">Nueva página</h2>
          <input className="field" name="title" placeholder="Título" required />
          <input className="field" name="icon" placeholder="Icono o letra" />
          <textarea className="field min-h-24" name="notes" placeholder="Notas" />
          <SubmitButton>Crear página</SubmitButton>
        </ActionForm>

        <ActionForm
          action={createDatabaseAction}
          successMessage="Base creada."
          className="card space-y-4"
          skeletonRows={2}
        >
          <h2 className="font-semibold">Nueva base</h2>
          <input className="field" name="name" placeholder="Nombre" required />
          <select className="field" name="pageId" defaultValue={pages[0]?.id ?? ""}>
            <option value="">Sin página</option>
            {pages.map((page) => (
              <option key={page.id} value={page.id}>
                {page.title}
              </option>
            ))}
          </select>
          <SubmitButton>Crear base</SubmitButton>
        </ActionForm>
      </main>
    </>
  );
}
