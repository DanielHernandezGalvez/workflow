import { createInboxAction, createTaskAction } from "@/app/actions";

export function QuickCapture() {
  return (
    <section className="card space-y-3">
      <h2 className="font-semibold">Captura rápida</h2>
      <form action={createInboxAction} className="flex gap-2">
        <input
          className="field"
          name="body"
          placeholder="Lo que llegó por WhatsApp..."
          required
        />
        <button className="btn btn-primary shrink-0" type="submit">
          Guardar
        </button>
      </form>
      <form action={createTaskAction} className="flex gap-2">
        <input
          className="field"
          name="title"
          placeholder="Nueva tarea importante"
          required
        />
        <input type="hidden" name="important" value="true" />
        <button className="btn btn-ghost shrink-0" type="submit">
          Tarea
        </button>
      </form>
    </section>
  );
}
