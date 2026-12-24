import { createDateAction } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { DATE_KINDS, LABELS } from "@/lib/constants";
import { addDaysISO, formatDate, todayISO } from "@/lib/format";
import { getClients, getDates } from "@/lib/queries";
import { requireSession } from "@/lib/session";

export default async function FechasPage() {
  const session = await requireSession();
  const [dateRows, clientRows] = await Promise.all([
    getDates(session.user.id),
    getClients(session.user.id),
  ]);
  const start = todayISO();
  const end = addDaysISO(30);
  const upcoming = dateRows.filter(
    (item) => item.occursOn >= start && item.occursOn <= end,
  );
  const clientName = (id?: string | null) =>
    clientRows.find((client) => client.id === id)?.name;

  return (
    <>
      <AppHeader title="Fechas" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <p className="text-sm text-muted">Próximos 30 días</p>
        {upcoming.length === 0 ? (
          <p className="card text-sm text-muted">No hay fechas en este periodo.</p>
        ) : (
          upcoming.map((item) => (
            <article key={item.id} className="card">
              <p className="text-xs uppercase tracking-wide text-warn">
                {LABELS[item.kind] ?? item.kind}
              </p>
              <h2 className="font-semibold">{item.title}</h2>
              <p className="text-sm text-muted">
                {formatDate(item.occursOn)}
                {item.clientId ? ` · ${clientName(item.clientId)}` : ""}
              </p>
            </article>
          ))
        )}

        <ActionForm
          action={createDateAction}
          successMessage="Fecha guardada."
          className="card space-y-4"
          skeletonRows={5}
        >
          <h2 className="font-semibold">Nueva fecha</h2>
          <input className="field" name="title" placeholder="Título" required />
          <select className="field" name="kind" defaultValue="dominio">
            {DATE_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {LABELS[kind]}
              </option>
            ))}
          </select>
          <select className="field" name="clientId" defaultValue="">
            <option value="">Sin cliente</option>
            {clientRows.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
          <input className="field" name="occursOn" type="date" required />
          <select className="field" name="recurrence" defaultValue="none">
            <option value="none">Sin repetición</option>
            <option value="mensual">Mensual</option>
            <option value="anual">Anual</option>
          </select>
          <SubmitButton>Guardar fecha</SubmitButton>
        </ActionForm>
      </main>
    </>
  );
}
