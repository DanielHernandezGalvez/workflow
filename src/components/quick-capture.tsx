import { createInboxAction, createTaskAction } from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";

export function QuickCapture() {
  return (
    <section className="card space-y-4">
      <h2 className="font-semibold">Captura rápida</h2>
      <ActionForm
        action={createInboxAction}
        successMessage="Guardado en la bandeja."
        className="flex gap-3"
        skeletonRows={1}
      >
        <input
          className="field"
          name="body"
          placeholder="Lo que llegó por WhatsApp..."
          required
        />
        <SubmitButton className="btn btn-primary shrink-0">Guardar</SubmitButton>
      </ActionForm>
      <ActionForm
        action={createTaskAction}
        successMessage="Tarea creada."
        className="flex gap-3"
        skeletonRows={1}
      >
        <input
          className="field"
          name="title"
          placeholder="Nueva tarea importante"
          required
        />
        <input type="hidden" name="important" value="true" />
        <SubmitButton className="btn btn-ghost shrink-0">Tarea</SubmitButton>
      </ActionForm>
    </section>
  );
}
