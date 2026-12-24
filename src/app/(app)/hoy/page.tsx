import Link from "next/link";
import { AppHeader } from "@/components/app-header";
import { QuickCapture } from "@/components/quick-capture";
import { LABELS } from "@/lib/constants";
import { formatDate, todayISO } from "@/lib/format";
import {
  getClients,
  getInbox,
  getProjects,
  getRunningTimer,
  getTasks,
  getUpcomingDates,
} from "@/lib/queries";
import { requireSession } from "@/lib/session";
import { stopTimerAction, toggleTaskAction } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";

export default async function HoyPage() {
  const session = await requireSession();
  const userId = session.user.id;
  const [dateRows, taskRows, inbox, clientRows, projectRows, timer] =
    await Promise.all([
      getUpcomingDates(userId, 30),
      getTasks(userId),
      getInbox(userId),
      getClients(userId),
      getProjects(userId),
      getRunningTimer(userId),
    ]);

  const today = todayISO();
  const risk = dateRows.filter((item) =>
    ["dominio", "hosting", "ssl", "cobro"].includes(item.kind),
  );
  const agenda = dateRows.filter((item) => item.occursOn === today);
  const openTasks = taskRows.filter((task) => task.status !== "hecha");
  const nowTasks = openTasks.filter(
    (task) => (task.urgent && task.important) || (task.dueAt && task.dueAt < today),
  );
  const waiting = openTasks.filter((task) => task.waitingOnClient);
  const recent = [...clientRows]
    .sort((a, b) => {
      const aTime = a.lastOpenedAt?.getTime() ?? 0;
      const bTime = b.lastOpenedAt?.getTime() ?? 0;
      return bTime - aTime;
    })
    .slice(0, 4);
  const timerProject = projectRows.find((project) => project.id === timer?.projectId);

  return (
    <>
      <AppHeader title="Hoy" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        {timer ? (
          <section className="card flex items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">Timer activo</p>
              <p className="font-semibold">{timerProject?.name ?? "Proyecto"}</p>
            </div>
            <ActionForm
              action={stopTimerAction}
              successMessage="Timer detenido."
              skeletonRows={1}
              resetOnSuccess={false}
            >
              <SubmitButton className="btn btn-primary">Detener</SubmitButton>
            </ActionForm>
          </section>
        ) : null}

        <section className="space-y-2">
          <h2 className="font-semibold">Riesgo y cobros</h2>
          {risk.length === 0 ? (
            <p className="card text-sm text-muted">Nada vence en 30 días.</p>
          ) : (
            risk.map((item) => (
              <article key={item.id} className="card">
                <p className="text-xs uppercase tracking-wide text-warn">
                  {LABELS[item.kind] ?? item.kind}
                </p>
                <p className="font-semibold">{item.title}</p>
                <p className="text-sm text-muted">{formatDate(item.occursOn)}</p>
              </article>
            ))
          )}
        </section>

        <section className="space-y-2">
          <h2 className="font-semibold">Agenda de hoy</h2>
          {agenda.length === 0 ? (
            <p className="card text-sm text-muted">Sin juntas ni entregas hoy.</p>
          ) : (
            agenda.map((item) => (
              <article key={item.id} className="card">
                <p className="font-semibold">{item.title}</p>
                <p className="text-sm text-muted">{LABELS[item.kind] ?? item.kind}</p>
              </article>
            ))
          )}
        </section>

        <section className="space-y-2">
          <h2 className="font-semibold">Hacer ahora</h2>
          {nowTasks.length === 0 ? (
            <p className="card text-sm text-muted">No hay urgencias abiertas.</p>
          ) : (
            nowTasks.map((task) => (
              <ActionForm
                key={task.id}
                action={toggleTaskAction}
                successMessage="Tarea actualizada."
                className="card flex gap-3"
                skeletonRows={1}
                resetOnSuccess={false}
              >
                <input type="hidden" name="id" value={task.id} />
                <SubmitButton className="btn btn-ghost px-3">✓</SubmitButton>
                <div>
                  <p className="font-semibold">{task.title}</p>
                  {task.dueAt ? (
                    <p className="text-sm text-muted">{formatDate(task.dueAt)}</p>
                  ) : null}
                </div>
              </ActionForm>
            ))
          )}
        </section>

        <section className="space-y-2">
          <h2 className="font-semibold">Esperando al cliente</h2>
          {waiting.length === 0 ? (
            <p className="card text-sm text-muted">Nada bloqueado por cliente.</p>
          ) : (
            waiting.map((task) => (
              <article key={task.id} className="card">
                <p className="font-semibold">{task.title}</p>
              </article>
            ))
          )}
        </section>

        <QuickCapture />

        {inbox.length > 0 ? (
          <Link href="/bandeja" className="card block">
            Bandeja: {inbox.length} pendientes
          </Link>
        ) : null}

        <section className="space-y-2">
          <h2 className="font-semibold">Clientes recientes</h2>
          {recent.length === 0 ? (
            <Link href="/clientes/nuevo" className="card block">
              Crea tu primer cliente
            </Link>
          ) : (
            recent.map((client) => (
              <Link key={client.id} href={`/clientes/${client.id}`} className="card block">
                <p className="font-semibold">{client.name}</p>
                <p className="text-sm text-muted">{LABELS[client.status]}</p>
              </Link>
            ))
          )}
        </section>
      </main>
    </>
  );
}
