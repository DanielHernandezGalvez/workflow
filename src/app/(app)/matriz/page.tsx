import { createTaskAction, toggleTaskAction, updateTaskQuadrantAction } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { getClients, getTasks } from "@/lib/queries";
import { requireSession } from "@/lib/session";

const QUADRANTS = [
  { urgent: true, important: true, title: "Hacer ahora" },
  { urgent: false, important: true, title: "Planear" },
  { urgent: true, important: false, title: "Acotar" },
  { urgent: false, important: false, title: "Después" },
];

export default async function MatrizPage() {
  const session = await requireSession();
  const [taskRows, clientRows] = await Promise.all([
    getTasks(session.user.id),
    getClients(session.user.id),
  ]);
  const open = taskRows.filter((task) => task.status !== "hecha");
  const clientName = (id?: string | null) =>
    clientRows.find((client) => client.id === id)?.name;

  return (
    <>
      <AppHeader title="Matriz" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <ActionForm
          action={createTaskAction}
          successMessage="Tarea creada."
          className="card space-y-3"
          skeletonRows={3}
        >
          <input className="field" name="title" placeholder="Nueva tarea" required />
          <select className="field" name="clientId" defaultValue="">
            <option value="">Sin cliente</option>
            {clientRows.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
          <div className="flex gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" name="urgent" /> Urgente
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" name="important" defaultChecked /> Importante
            </label>
          </div>
          <SubmitButton>Agregar</SubmitButton>
        </ActionForm>

        {QUADRANTS.map((quadrant) => {
          const items = open.filter(
            (task) =>
              task.urgent === quadrant.urgent &&
              task.important === quadrant.important,
          );
          return (
            <section key={quadrant.title} className="space-y-2">
              <h2 className="font-semibold">{quadrant.title}</h2>
              {items.length === 0 ? (
                <p className="card text-sm text-muted">Vacío</p>
              ) : (
                items.map((task) => (
                  <article key={task.id} className="card space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{task.title}</p>
                        <p className="text-sm text-muted">
                          {clientName(task.clientId) ?? "Sin cliente"}
                        </p>
                      </div>
                      <ActionForm
                        action={toggleTaskAction}
                        successMessage="Tarea completada."
                        skeletonRows={1}
                        resetOnSuccess={false}
                      >
                        <input type="hidden" name="id" value={task.id} />
                        <SubmitButton className="btn btn-ghost px-3">✓</SubmitButton>
                      </ActionForm>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {QUADRANTS.map((target) => (
                        <ActionForm
                          key={target.title}
                          action={updateTaskQuadrantAction}
                          successMessage="Tarea movida de cuadrante."
                          skeletonRows={1}
                          resetOnSuccess={false}
                        >
                          <input type="hidden" name="id" value={task.id} />
                          <input type="hidden" name="urgent" value={String(target.urgent)} />
                          <input
                            type="hidden"
                            name="important"
                            value={String(target.important)}
                          />
                          <SubmitButton className="btn btn-ghost w-full text-xs">
                            {target.title}
                          </SubmitButton>
                        </ActionForm>
                      ))}
                    </div>
                  </article>
                ))
              )}
            </section>
          );
        })}
      </main>
    </>
  );
}
