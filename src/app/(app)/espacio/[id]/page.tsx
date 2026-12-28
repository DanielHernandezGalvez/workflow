import Link from "next/link";
import { notFound } from "next/navigation";
import { updatePageAction } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { getDatabases, getPage } from "@/lib/queries";
import { requireSession } from "@/lib/session";

export default async function PaginaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;
  const page = await getPage(session.user.id, id);
  if (!page) notFound();
  const databases = (await getDatabases(session.user.id)).filter(
    (database) => database.pageId === page.id,
  );

  return (
    <>
      <AppHeader title={page.title} />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <ActionForm
          action={updatePageAction}
          successMessage="Página actualizada."
          className="card space-y-4"
          skeletonRows={3}
          resetOnSuccess={false}
        >
          <input type="hidden" name="id" value={page.id} />
          <input className="field" name="title" defaultValue={page.title} />
          <input className="field" name="icon" defaultValue={page.icon ?? ""} />
          <textarea
            className="field min-h-32"
            name="notes"
            defaultValue={page.notes ?? ""}
          />
          <SubmitButton>Guardar página</SubmitButton>
        </ActionForm>

        <section className="space-y-2">
          <h2 className="font-semibold">Bases de esta página</h2>
          {databases.length === 0 ? (
            <p className="card text-sm text-muted">Todavía no hay bases aquí.</p>
          ) : (
            databases.map((database) => (
              <Link
                key={database.id}
                href={`/bases/${database.id}`}
                className="card block font-semibold"
              >
                {database.name}
              </Link>
            ))
          )}
        </section>
      </main>
    </>
  );
}
