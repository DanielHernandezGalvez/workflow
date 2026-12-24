import Link from "next/link";
import { notFound } from "next/navigation";
import {
  addManualTimeAction,
  createCredentialAction,
  createDateAction,
  createMeetingAction,
  createProjectAction,
  createResourceAction,
  createTaskAction,
  lockVaultAction,
  meetingToTasksAction,
  setupVaultAction,
  startTimerAction,
  stopTimerAction,
  toggleChecklistAction,
  unlockVaultAction,
  updateClientAction,
  updateProjectAction,
} from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { CredentialCard } from "@/components/credential-card";
import {
  CREDENTIAL_KINDS,
  DATE_KINDS,
  LABELS,
  PROJECT_STATUSES,
  PROJECT_TYPES,
  RESOURCE_KINDS,
} from "@/lib/constants";
import { daysBetween, formatDate, hoursFromMinutes } from "@/lib/format";
import {
  ensureTechnologies,
  getClient,
  getCredentials,
  getDates,
  getMeetings,
  getProjectTechnologies,
  getProjects,
  getResources,
  getRunningTimer,
  getTasks,
  getTimeEntries,
  touchClient,
} from "@/lib/queries";
import { requireSession } from "@/lib/session";
import { getUnlockedVaultKey, getVaultProfile } from "@/lib/vault";

const TABS = [
  ["resumen", "Resumen"],
  ["accesos", "Accesos"],
  ["recursos", "Recursos"],
  ["juntas", "Juntas"],
  ["tareas", "Tareas"],
] as const;

export default async function ClienteFichaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;
  const { tab = "resumen" } = await searchParams;
  const client = await getClient(session.user.id, id);
  if (!client) notFound();
  await touchClient(session.user.id, id);

  const [
    projectRows,
    resourceRows,
    credentialRows,
    meetingRows,
    taskRows,
    dateRows,
    timeRows,
    timer,
    techCatalog,
    vaultProfile,
    vaultKey,
  ] = await Promise.all([
    getProjects(session.user.id, id),
    getResources(session.user.id, id),
    getCredentials(session.user.id, id),
    getMeetings(session.user.id, id),
    getTasks(session.user.id, id),
    getDates(session.user.id, id),
    getTimeEntries(session.user.id),
    getRunningTimer(session.user.id),
    ensureTechnologies(),
    getVaultProfile(session.user.id),
    getUnlockedVaultKey(),
  ]);

  const unlocked = Boolean(vaultKey);

  return (
    <>
      <AppHeader title={client.name} />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <div className="flex gap-2 overflow-x-auto">
          {TABS.map(([value, label]) => (
            <Link
              key={value}
              href={`/clientes/${id}?tab=${value}`}
              className={`btn shrink-0 text-sm ${
                tab === value ? "btn-primary" : "btn-ghost"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        {tab === "resumen" ? (
          <>
            <ActionForm
              action={updateClientAction}
              successMessage="Ficha actualizada."
              className="card space-y-4"
              skeletonRows={7}
              resetOnSuccess={false}
            >
              <input type="hidden" name="id" value={client.id} />
              <input className="field" name="name" defaultValue={client.name} />
              <select className="field" name="status" defaultValue={client.status}>
                <option value="activo">Activo</option>
                <option value="pausa">En pausa</option>
                <option value="mantenimiento">Mantenimiento</option>
                <option value="cerrado">Cerrado</option>
              </select>
              <input className="field" name="contactName" defaultValue={client.contactName ?? ""} placeholder="Contacto" />
              <input className="field" name="phone" defaultValue={client.phone ?? ""} placeholder="Teléfono" />
              <input className="field" name="email" defaultValue={client.email ?? ""} placeholder="Correo" />
              <input className="field" name="whatsappUrl" defaultValue={client.whatsappUrl ?? ""} placeholder="WhatsApp" />
              {client.whatsappUrl ? (
                <a className="text-sm text-accent" href={client.whatsappUrl} target="_blank">
                  Abrir grupo de WhatsApp
                </a>
              ) : null}
              <textarea className="field min-h-20" name="collaboratorNotes" defaultValue={client.collaboratorNotes ?? ""} placeholder="Notas de colaboradoras" />
              <textarea className="field min-h-20" name="notes" defaultValue={client.notes ?? ""} placeholder="Notas" />
              <SubmitButton>Guardar ficha</SubmitButton>
            </ActionForm>

            {projectRows.map((project) => {
              const minutes = timeRows
                .filter((entry) => entry.projectId === project.id)
                .reduce((sum, entry) => sum + (entry.minutes ?? 0), 0);
              const days = daysBetween(project.startedAt, project.deliveredAt);
              const checklist = project.checklist
                ? (JSON.parse(project.checklist) as { item: string; done: boolean }[])
                : [];
              return (
                <ProjectCard
                  key={project.id}
                  project={project}
                  minutes={minutes}
                  days={days}
                  checklist={checklist}
                  techCatalog={techCatalog}
                  timerProjectId={timer?.projectId}
                  userId={session.user.id}
                />
              );
            })}

            <ActionForm
              action={createProjectAction}
              successMessage="Proyecto agregado."
              className="card space-y-4"
              skeletonRows={3}
            >
              <h2 className="font-semibold">Otro proyecto</h2>
              <input type="hidden" name="clientId" value={client.id} />
              <input className="field" name="name" placeholder="Nombre" required />
              <select className="field" name="type" defaultValue="sitio">
                {PROJECT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {LABELS[type]}
                  </option>
                ))}
              </select>
              <SubmitButton className="btn btn-ghost w-full">Agregar proyecto</SubmitButton>
            </ActionForm>

            <section className="space-y-2">
              <h2 className="font-semibold">Fechas del cliente</h2>
              {dateRows.map((item) => (
                <article key={item.id} className="card">
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-sm text-muted">
                    {LABELS[item.kind]} · {formatDate(item.occursOn)}
                  </p>
                </article>
              ))}
            </section>
          </>
        ) : null}

        {tab === "accesos" ? (
          <>
            <section className="card space-y-4">
              <h2 className="font-semibold">Bóveda</h2>
              {!vaultProfile ? (
                <ActionForm
                  action={setupVaultAction}
                  successMessage="Bóveda lista."
                  className="space-y-4"
                  skeletonRows={2}
                >
                  <input className="field" name="passphrase" type="password" placeholder="Crea tu frase de bóveda" required />
                  <SubmitButton>Crear bóveda</SubmitButton>
                </ActionForm>
              ) : unlocked ? (
                <ActionForm
                  action={lockVaultAction}
                  successMessage="Bóveda bloqueada."
                  skeletonRows={1}
                  resetOnSuccess={false}
                >
                  <p className="mb-2 text-sm text-ok">Bóveda desbloqueada por 20 minutos.</p>
                  <SubmitButton className="btn btn-ghost w-full">Bloquear</SubmitButton>
                </ActionForm>
              ) : (
                <ActionForm
                  action={unlockVaultAction}
                  successMessage="Bóveda desbloqueada."
                  className="space-y-4"
                  skeletonRows={2}
                >
                  <input className="field" name="passphrase" type="password" placeholder="Frase de bóveda" required />
                  <SubmitButton>Desbloquear</SubmitButton>
                </ActionForm>
              )}
            </section>
            {credentialRows.map((row) => (
              <CredentialCard
                key={row.id}
                id={row.id}
                label={row.label}
                kind={LABELS[row.kind] ?? row.kind}
                url={row.url}
                unlocked={unlocked}
              />
            ))}
            {unlocked ? (
              <ActionForm
                action={createCredentialAction}
                successMessage="Acceso guardado y cifrado."
                className="card space-y-4"
                skeletonRows={6}
              >
                <h2 className="font-semibold">Nuevo acceso</h2>
                <input type="hidden" name="clientId" value={client.id} />
                <input className="field" name="label" placeholder="Etiqueta" required />
                <select className="field" name="kind" defaultValue="cpanel">
                  {CREDENTIAL_KINDS.map((kind) => (
                    <option key={kind} value={kind}>
                      {LABELS[kind]}
                    </option>
                  ))}
                </select>
                <input className="field" name="url" placeholder="URL" />
                <input className="field" name="username" placeholder="Usuario" />
                <input className="field" name="password" type="password" placeholder="Contraseña" />
                <textarea className="field" name="notes" placeholder="Notas secretas" />
                <SubmitButton>Guardar cifrado</SubmitButton>
              </ActionForm>
            ) : null}
          </>
        ) : null}

        {tab === "recursos" ? (
          <>
            {resourceRows.map((row) => (
              <article key={row.id} className="card">
                <p className="text-xs uppercase tracking-wide text-muted">
                  {LABELS[row.kind] ?? row.kind}
                </p>
                <h3 className="font-semibold">{row.title}</h3>
                {row.url ? (
                  <a className="text-sm text-accent" href={row.url} target="_blank">
                    {row.url}
                  </a>
                ) : null}
                {row.notes ? <p className="text-sm text-muted">{row.notes}</p> : null}
              </article>
            ))}
            <ActionForm
              action={createResourceAction}
              successMessage="Recurso guardado."
              className="card space-y-4"
              skeletonRows={4}
            >
              <input type="hidden" name="clientId" value={client.id} />
              <input className="field" name="title" placeholder="Título" required />
              <select className="field" name="kind" defaultValue="drive">
                {RESOURCE_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {LABELS[kind]}
                  </option>
                ))}
              </select>
              <input className="field" name="url" placeholder="Link" />
              <textarea className="field" name="notes" placeholder="Notas" />
              <SubmitButton>Guardar recurso</SubmitButton>
            </ActionForm>
          </>
        ) : null}

        {tab === "juntas" ? (
          <>
            {meetingRows.map((meeting) => (
              <article key={meeting.id} className="card space-y-2">
                <h3 className="font-semibold">{meeting.title}</h3>
                <p className="text-sm text-muted">{formatDate(meeting.heldAt)}</p>
                {meeting.summary ? <p>{meeting.summary}</p> : null}
                {meeting.agreements ? (
                  <ActionForm
                    action={meetingToTasksAction}
                    successMessage="Acuerdos convertidos en tareas."
                    skeletonRows={1}
                    resetOnSuccess={false}
                  >
                    <input type="hidden" name="clientId" value={client.id} />
                    <input type="hidden" name="agreements" value={meeting.agreements} />
                    <SubmitButton className="btn btn-ghost text-sm">
                      Convertir acuerdos en tareas
                    </SubmitButton>
                  </ActionForm>
                ) : null}
              </article>
            ))}
            <ActionForm
              action={createMeetingAction}
              successMessage="Junta guardada."
              className="card space-y-4"
              skeletonRows={6}
            >
              <input type="hidden" name="clientId" value={client.id} />
              <input className="field" name="title" placeholder="Título de la junta" required />
              <input className="field" name="heldAt" type="datetime-local" />
              <input className="field" name="recordingUrl" placeholder="Link Taqtic o grabación" />
              <textarea className="field min-h-24" name="transcript" placeholder="Pega la transcripción" />
              <textarea className="field min-h-20" name="summary" placeholder="Resumen" />
              <textarea className="field min-h-20" name="agreements" placeholder="Un acuerdo por línea" />
              <SubmitButton>Guardar junta</SubmitButton>
            </ActionForm>
          </>
        ) : null}

        {tab === "tareas" ? (
          <>
            {taskRows.map((task) => (
              <article key={task.id} className="card">
                <p className="font-semibold">{task.title}</p>
                <p className="text-sm text-muted">{LABELS[task.status]}</p>
              </article>
            ))}
            <ActionForm
              action={createTaskAction}
              successMessage="Tarea creada."
              className="card space-y-4"
              skeletonRows={5}
            >
              <input type="hidden" name="clientId" value={client.id} />
              <input className="field" name="title" placeholder="Nueva tarea" required />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="urgent" /> Urgente
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="important" defaultChecked /> Importante
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="waitingOnClient" /> Esperando al cliente
              </label>
              <input className="field" name="dueAt" type="date" />
              <SubmitButton>Agregar tarea</SubmitButton>
            </ActionForm>
            <ActionForm
              action={createDateAction}
              successMessage="Fecha guardada."
              className="card space-y-4"
              skeletonRows={4}
            >
              <h2 className="font-semibold">Nueva fecha</h2>
              <input type="hidden" name="clientId" value={client.id} />
              <input className="field" name="title" placeholder="Título" required />
              <select className="field" name="kind" defaultValue="entrega">
                {DATE_KINDS.map((kind) => (
                  <option key={kind} value={kind}>
                    {LABELS[kind]}
                  </option>
                ))}
              </select>
              <input className="field" name="occursOn" type="date" required />
              <SubmitButton className="btn btn-ghost w-full">Guardar fecha</SubmitButton>
            </ActionForm>
          </>
        ) : null}
      </main>
    </>
  );
}

async function ProjectCard({
  project,
  minutes,
  days,
  checklist,
  techCatalog,
  timerProjectId,
  userId,
}: {
  project: Awaited<ReturnType<typeof getProjects>>[number];
  minutes: number;
  days: number | null;
  checklist: { item: string; done: boolean }[];
  techCatalog: { id: string; name: string }[];
  timerProjectId?: string;
  userId: string;
}) {
  const selected = await getProjectTechnologies(userId, project.id);
  const selectedIds = new Set(selected.map((item) => item.id));
  const running = timerProjectId === project.id;

  return (
    <section className="card space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold">{project.name}</h2>
          <p className="text-sm text-muted">
            {LABELS[project.status]} · {days ?? 0} días · {hoursFromMinutes(minutes)} h
          </p>
        </div>
        {running ? (
          <ActionForm
            action={stopTimerAction}
            successMessage="Timer detenido."
            skeletonRows={1}
            resetOnSuccess={false}
          >
            <SubmitButton className="btn btn-primary text-sm">Detener</SubmitButton>
          </ActionForm>
        ) : (
          <ActionForm
            action={startTimerAction}
            successMessage="Timer iniciado."
            skeletonRows={1}
            resetOnSuccess={false}
          >
            <input type="hidden" name="projectId" value={project.id} />
            <SubmitButton className="btn btn-ghost text-sm">Timer</SubmitButton>
          </ActionForm>
        )}
      </div>
      <ActionForm
        action={updateProjectAction}
        successMessage="Proyecto actualizado."
        className="space-y-4"
        skeletonRows={8}
        resetOnSuccess={false}
      >
        <input type="hidden" name="id" value={project.id} />
        <input className="field" name="name" defaultValue={project.name} />
        <select className="field" name="type" defaultValue={project.type}>
          {PROJECT_TYPES.map((type) => (
            <option key={type} value={type}>
              {LABELS[type]}
            </option>
          ))}
        </select>
        <select className="field" name="status" defaultValue={project.status}>
          {PROJECT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {LABELS[status]}
            </option>
          ))}
        </select>
        <input className="field" name="liveUrl" defaultValue={project.liveUrl ?? ""} placeholder="URL en vivo" />
        <input className="field" name="stagingUrl" defaultValue={project.stagingUrl ?? ""} placeholder="Staging" />
        <input className="field" name="domain" defaultValue={project.domain ?? ""} placeholder="Dominio" />
        <input className="field" name="hosting" defaultValue={project.hosting ?? ""} placeholder="Hosting" />
        <input className="field" name="startedAt" type="date" defaultValue={project.startedAt ?? ""} />
        <input className="field" name="deliveredAt" type="date" defaultValue={project.deliveredAt ?? ""} />
        <div className="flex flex-wrap gap-2">
          {techCatalog.map((tech) => (
            <label key={tech.id} className="chip text-sm">
              <input
                className="mr-2"
                type="checkbox"
                name="technologyIds"
                value={tech.id}
                defaultChecked={selectedIds.has(tech.id)}
              />
              {tech.name}
            </label>
          ))}
        </div>
        <SubmitButton className="btn btn-ghost w-full">Guardar proyecto</SubmitButton>
      </ActionForm>
      <div className="space-y-2">
        {checklist.map((item, index) => (
          <ActionForm
            key={item.item}
            action={toggleChecklistAction}
            successMessage="Checklist actualizado."
            className="flex items-center gap-2"
            skeletonRows={1}
            resetOnSuccess={false}
          >
            <input type="hidden" name="id" value={project.id} />
            <input type="hidden" name="index" value={index} />
            <SubmitButton className="btn btn-ghost px-3 text-sm">
              {item.done ? "✓" : "○"}
            </SubmitButton>
            <span className={item.done ? "text-muted line-through" : ""}>{item.item}</span>
          </ActionForm>
        ))}
      </div>
      <ActionForm
        action={addManualTimeAction}
        successMessage="Horas registradas."
        className="grid grid-cols-3 gap-3"
        skeletonRows={1}
      >
        <input type="hidden" name="projectId" value={project.id} />
        <input className="field" name="hours" type="number" min="0" placeholder="Horas" />
        <input className="field" name="minutes" type="number" min="0" placeholder="Min" />
        <SubmitButton className="btn btn-ghost">Cargar</SubmitButton>
      </ActionForm>
    </section>
  );
}
