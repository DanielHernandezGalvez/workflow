import { AppHeader } from "@/components/app-header";
import { ProductivityCharts } from "@/components/productivity-charts";
import { LABELS, PROJECT_TYPES } from "@/lib/constants";
import { daysBetween, hoursFromMinutes } from "@/lib/format";
import { getProductivityData } from "@/lib/queries";
import { requireSession } from "@/lib/session";

function monthKey(value: string | Date) {
  const date = typeof value === "string" ? new Date(`${value}T00:00:00`) : value;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function weekKey(value: Date) {
  const date = new Date(value);
  const day = date.getDay() || 7;
  date.setDate(date.getDate() - day + 1);
  return date.toISOString().slice(0, 10);
}

export default async function ProductividadPage({
  searchParams,
}: {
  searchParams: Promise<{ rango?: string; tipo?: string }>;
}) {
  const session = await requireSession();
  const { rango = "anio", tipo = "" } = await searchParams;
  const { projectRows, timeRows, techRows } = await getProductivityData(
    session.user.id,
  );

  const now = new Date();
  const from = new Date(now);
  if (rango === "mes") from.setMonth(now.getMonth() - 1);
  else if (rango === "trimestre") from.setMonth(now.getMonth() - 3);
  else from.setFullYear(now.getFullYear() - 1);

  const projects = projectRows.filter((project) => {
    if (tipo && project.type !== tipo) return false;
    const stamp = project.deliveredAt ?? project.startedAt;
    if (!stamp) return true;
    return new Date(`${stamp}T00:00:00`) >= from;
  });

  const minutesByProject = new Map<string, number>();
  for (const entry of timeRows) {
    minutesByProject.set(
      entry.projectId,
      (minutesByProject.get(entry.projectId) ?? 0) + (entry.minutes ?? 0),
    );
  }

  const delivered = projects.filter(
    (project) => project.startedAt && project.deliveredAt,
  );
  const withHours = projects.filter(
    (project) => (minutesByProject.get(project.id) ?? 0) > 0,
  );

  const deliveredByMonthMap = new Map<string, number>();
  const daysByMonth = new Map<string, number[]>();
  const hoursByMonth = new Map<string, number[]>();

  for (const project of delivered) {
    const key = monthKey(project.deliveredAt!);
    deliveredByMonthMap.set(key, (deliveredByMonthMap.get(key) ?? 0) + 1);
    const days = daysBetween(project.startedAt, project.deliveredAt);
    if (days !== null) {
      daysByMonth.set(key, [...(daysByMonth.get(key) ?? []), days]);
    }
    const minutes = minutesByProject.get(project.id) ?? 0;
    if (minutes > 0) {
      hoursByMonth.set(key, [
        ...(hoursByMonth.get(key) ?? []),
        hoursFromMinutes(minutes),
      ]);
    }
  }

  const hoursByWeekMap = new Map<string, number>();
  for (const entry of timeRows) {
    if (!entry.minutes || entry.startedAt < from) continue;
    const key = weekKey(entry.startedAt);
    hoursByWeekMap.set(
      key,
      (hoursByWeekMap.get(key) ?? 0) + hoursFromMinutes(entry.minutes),
    );
  }

  const techHours = new Map<string, number[]>();
  for (const project of withHours) {
    const hours = hoursFromMinutes(minutesByProject.get(project.id) ?? 0);
    const techs = techRows.filter((row) => row.projectId === project.id);
    for (const tech of techs) {
      techHours.set(tech.name, [...(techHours.get(tech.name) ?? []), hours]);
    }
  }

  const avg = (values: number[]) =>
    values.length
      ? Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) /
        10
      : 0;

  const deliveredByMonth = [...deliveredByMonthMap.entries()].map(([label, value]) => ({
    label,
    value,
  }));
  const avgDaysByMonth = [...daysByMonth.entries()].map(([label, values]) => ({
    label,
    value: avg(values),
  }));
  const avgHoursByMonth = [...hoursByMonth.entries()].map(([label, values]) => ({
    label,
    value: avg(values),
  }));
  const hoursByWeek = [...hoursByWeekMap.entries()].map(([label, value]) => ({
    label,
    value,
  }));
  const byTechnology = [...techHours.entries()].map(([label, values]) => ({
    label,
    value: avg(values),
  }));

  return (
    <>
      <AppHeader title="Productividad" />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <form className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <select className="field" name="rango" defaultValue={rango}>
            <option value="mes">Mes</option>
            <option value="trimestre">Trimestre</option>
            <option value="anio">Año</option>
          </select>
          <select className="field" name="tipo" defaultValue={tipo}>
            <option value="">Todos los tipos</option>
            {PROJECT_TYPES.map((type) => (
              <option key={type} value={type}>
                {LABELS[type]}
              </option>
            ))}
          </select>
          <button className="btn btn-ghost col-span-2" type="submit">
            Filtrar
          </button>
        </form>

        <section className="grid grid-cols-2 gap-3">
          <article className="card">
            <p className="text-sm text-muted">Abiertos</p>
            <p className="text-3xl font-semibold">
              {projects.filter((project) => !project.deliveredAt).length}
            </p>
          </article>
          <article className="card">
            <p className="text-sm text-muted">Entregados</p>
            <p className="text-3xl font-semibold">{delivered.length}</p>
          </article>
        </section>

        {delivered.length === 0 && withHours.length === 0 ? (
          <p className="card text-sm text-muted">
            Aún no hay proyectos con fechas y horas suficientes para graficar.
          </p>
        ) : (
          <ProductivityCharts
            deliveredByMonth={deliveredByMonth}
            avgDaysByMonth={avgDaysByMonth}
            avgHoursByMonth={avgHoursByMonth}
            hoursByWeek={hoursByWeek}
            byTechnology={byTechnology}
          />
        )}
      </main>
    </>
  );
}
