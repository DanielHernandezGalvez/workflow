import {
  addManualTimeAction,
  moveRowStatusAction,
  startTimerAction,
  stopTimerAction,
  toggleRowDoneAction,
} from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { formatDuration } from "@/lib/format";

type Option = { id: string; name: string; color: string | null };

export function PostitCard({
  rowId,
  title,
  done,
  minutes,
  due,
  statusId,
  options,
  running,
}: {
  rowId: string;
  title: string;
  done: boolean;
  minutes: number;
  due?: string | null;
  statusId?: string | null;
  options: Option[];
  running: boolean;
}) {
  const current = options.find((option) => option.id === statusId);
  const next = options.find((option) => option.id !== statusId) ?? options[0];

  return (
    <article
      className="postit"
      style={{ background: current?.color ?? "#f5e6a8" }}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className={`font-semibold ${done ? "line-through opacity-70" : ""}`}>
          {title}
        </h3>
        <ActionForm
          action={toggleRowDoneAction}
          successMessage={done ? "Post-it reabierto." : "Post-it hecho."}
          skeletonRows={1}
          resetOnSuccess={false}
        >
          <input type="hidden" name="rowId" value={rowId} />
          <button className="chip text-sm" type="submit">
            {done ? "Hecho" : "Marcar"}
          </button>
        </ActionForm>
      </div>
      <p className="text-sm">
        {formatDuration(minutes)}
        {due ? ` · ${due}` : ""}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => (
          <ActionForm
            key={option.id}
            action={moveRowStatusAction}
            successMessage="Post-it movido."
            skeletonRows={1}
            resetOnSuccess={false}
          >
            <input type="hidden" name="rowId" value={rowId} />
            <input type="hidden" name="optionId" value={option.id} />
            <button
              className={`chip text-xs ${option.id === statusId ? "btn-primary" : ""}`}
              type="submit"
            >
              {option.name}
            </button>
          </ActionForm>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        {running ? (
          <ActionForm
            action={stopTimerAction}
            successMessage="Timer detenido."
            skeletonRows={1}
            resetOnSuccess={false}
          >
            <SubmitButton className="btn btn-primary">Pausa</SubmitButton>
          </ActionForm>
        ) : (
          <ActionForm
            action={startTimerAction}
            successMessage="Timer iniciado."
            skeletonRows={1}
            resetOnSuccess={false}
          >
            <input type="hidden" name="rowId" value={rowId} />
            <SubmitButton className="btn btn-primary">Play</SubmitButton>
          </ActionForm>
        )}
        {next && next.id !== statusId ? (
          <span className="sr-only">{next.name}</span>
        ) : null}
      </div>
      <ActionForm
        action={addManualTimeAction}
        successMessage="Horas registradas."
        className="mt-3 flex gap-2"
        skeletonRows={1}
      >
        <input type="hidden" name="rowId" value={rowId} />
        <input className="field" name="hours" type="number" min="0" placeholder="Horas" />
        <input className="field" name="minutes" type="number" min="0" placeholder="Min" />
        <SubmitButton className="btn btn-ghost">Cargar</SubmitButton>
      </ActionForm>
    </article>
  );
}
