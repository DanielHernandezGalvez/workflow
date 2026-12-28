import { stopTimerAction } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { formatDuration } from "@/lib/format";
import { getBoard, getRunningTimer, getTimeEntries } from "@/lib/queries";
import { requireSession } from "@/lib/session";
import { getRow } from "@/server/rows";

export default async function TiempoPage() {
  const session = await requireSession();
  const [timer, entries] = await Promise.all([
    getRunningTimer(session.user.id),
    getTimeEntries(session.user.id),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const todayMinutes = entries
    .filter((entry) => entry.startedAt.toISOString().slice(0, 10) === today)
    .reduce((sum, entry) => sum + (entry.minutes ?? 0), 0);

  let runningTitle = "Post-it";
  if (timer) {
    const row = await getRow(session.user.id, timer.rowId);
    if (row) {
      const board = await getBoard(session.user.id, row.databaseId);
      const titleProperty = board.properties.find((property) => property.type === "title");
      runningTitle =
        (titleProperty &&
          board.rows.find((item) => item.id === row.id)?.values[titleProperty.id]
            ?.textValue) ||
        "Post-it";
    }
  }

  return (
    <>
      <AppHeader title="Tiempo" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <article className="card">
          <p className="text-sm text-muted">Hoy</p>
          <p className="text-2xl font-semibold">{formatDuration(todayMinutes)}</p>
        </article>
        {timer ? (
          <article className="card space-y-3">
            <p className="text-sm text-muted">Timer activo</p>
            <h2 className="font-semibold">{runningTitle}</h2>
            <ActionForm
              action={stopTimerAction}
              successMessage="Timer detenido."
              skeletonRows={1}
              resetOnSuccess={false}
            >
              <SubmitButton>Pausa</SubmitButton>
            </ActionForm>
          </article>
        ) : (
          <p className="card text-sm text-muted">No hay un timer activo.</p>
        )}
      </main>
    </>
  );
}
