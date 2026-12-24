import { resolveInboxAction } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { getClients, getInbox } from "@/lib/queries";
import { requireSession } from "@/lib/session";

export default async function BandejaPage() {
  const session = await requireSession();
  const [items, clientRows] = await Promise.all([
    getInbox(session.user.id),
    getClients(session.user.id),
  ]);

  return (
    <>
      <AppHeader title="Bandeja" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        {items.length === 0 ? (
          <p className="card text-sm text-muted">La bandeja está vacía.</p>
        ) : (
          items.map((item) => (
            <article key={item.id} className="card space-y-4">
              <p>{item.body}</p>
              <ActionForm
                action={resolveInboxAction}
                successMessage="Bandeja actualizada."
                className="space-y-4"
                skeletonRows={2}
                resetOnSuccess={false}
              >
                <input type="hidden" name="id" value={item.id} />
                <select className="field" name="clientId" defaultValue="">
                  <option value="">Sin cliente</option>
                  {clientRows.map((client) => (
                    <option key={client.id} value={client.id}>
                      {client.name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <SubmitButton className="btn btn-primary" name="mode" value="tarea">
                    Hacer tarea
                  </SubmitButton>
                  <SubmitButton className="btn btn-ghost" name="mode" value="cerrar">
                    Archivar
                  </SubmitButton>
                </div>
              </ActionForm>
            </article>
          ))
        )}
      </main>
    </>
  );
}
