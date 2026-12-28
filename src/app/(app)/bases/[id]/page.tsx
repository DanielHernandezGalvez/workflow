import Link from "next/link";
import { notFound } from "next/navigation";
import {
  createPropertyAction,
  createRowAction,
  setRowValueAction,
} from "@/app/actions";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AppHeader } from "@/components/app-header";
import { PostitCard } from "@/components/postit-card";
import { LABELS, PROPERTY_TYPES } from "@/lib/constants";
import { formatDuration } from "@/lib/format";
import { getBoard, getRunningTimer } from "@/lib/queries";
import { requireSession } from "@/lib/session";

export default async function BasePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ vista?: string }>;
}) {
  const session = await requireSession();
  const { id } = await params;
  const { vista = "tablero" } = await searchParams;

  let board;
  try {
    board = await getBoard(session.user.id, id);
  } catch {
    notFound();
  }

  const timer = await getRunningTimer(session.user.id);
  const titleProperty = board.properties.find((property) => property.type === "title");
  const statusProperty = board.properties.find((property) => property.type === "select");
  const doneProperty = board.properties.find((property) => property.type === "checkbox");
  const dueProperty = board.properties.find((property) => property.type === "date");
  const statusOptions = statusProperty
    ? board.optionsByProperty[statusProperty.id] ?? []
    : [];

  return (
    <>
      <AppHeader title={board.database.name} />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 py-4">
        <div className="flex gap-2">
          <Link
            href={`/bases/${id}?vista=tablero`}
            className={`btn text-sm ${vista === "tablero" ? "btn-primary" : "btn-ghost"}`}
          >
            Post-its
          </Link>
          <Link
            href={`/bases/${id}?vista=tabla`}
            className={`btn text-sm ${vista === "tabla" ? "btn-primary" : "btn-ghost"}`}
          >
            Tabla
          </Link>
          <Link
            href={`/bases/${id}?vista=campos`}
            className={`btn text-sm ${vista === "campos" ? "btn-primary" : "btn-ghost"}`}
          >
            Campos
          </Link>
        </div>

        <ActionForm
          action={createRowAction}
          successMessage="Post-it creado."
          className="card space-y-4"
          skeletonRows={2}
        >
          <input type="hidden" name="databaseId" value={id} />
          <input className="field" name="title" placeholder="Nuevo post-it" required />
          <SubmitButton>Agregar</SubmitButton>
        </ActionForm>

        {vista === "tablero" ? (
          <div className="space-y-4">
            {statusOptions.map((option) => {
              const cards = board.rows.filter((row) => {
                const status = statusProperty
                  ? row.values[statusProperty.id]?.textValue
                  : null;
                return status === option.id;
              });
              return (
                <section key={option.id} className="space-y-2">
                  <h2 className="font-semibold">{option.name}</h2>
                  {cards.length === 0 ? (
                    <p className="text-sm text-muted">Sin post-its.</p>
                  ) : (
                    cards.map((row) => (
                      <PostitCard
                        key={row.id}
                        rowId={row.id}
                        title={
                          (titleProperty &&
                            row.values[titleProperty.id]?.textValue) ||
                          "Sin título"
                        }
                        done={Boolean(
                          doneProperty && row.values[doneProperty.id]?.boolValue,
                        )}
                        minutes={row.minutes}
                        due={
                          dueProperty
                            ? row.values[dueProperty.id]?.textValue
                            : null
                        }
                        statusId={
                          statusProperty
                            ? row.values[statusProperty.id]?.textValue
                            : null
                        }
                        options={statusOptions}
                        running={timer?.rowId === row.id}
                      />
                    ))
                  )}
                </section>
              );
            })}
          </div>
        ) : null}

        {vista === "tabla" ? (
          <div className="space-y-3">
            {board.rows.map((row) => (
              <article key={row.id} className="card space-y-3">
                {board.properties.map((property) => {
                  const value = row.values[property.id];
                  if (property.type === "time") {
                    return (
                      <p key={property.id} className="text-sm">
                        {property.name}: {formatDuration(row.minutes)}
                      </p>
                    );
                  }
                  if (property.type === "select") {
                    const options = board.optionsByProperty[property.id] ?? [];
                    return (
                      <ActionForm
                        key={property.id}
                        action={setRowValueAction}
                        successMessage="Campo actualizado."
                        skeletonRows={1}
                        resetOnSuccess={false}
                      >
                        <input type="hidden" name="rowId" value={row.id} />
                        <input type="hidden" name="propertyId" value={property.id} />
                        <input type="hidden" name="type" value={property.type} />
                        <select
                          className="field"
                          name="value"
                          defaultValue={value?.textValue ?? ""}
                        >
                          {options.map((option) => (
                            <option key={option.id} value={option.id}>
                              {option.name}
                            </option>
                          ))}
                        </select>
                        <SubmitButton className="btn btn-ghost w-full">
                          Guardar {property.name}
                        </SubmitButton>
                      </ActionForm>
                    );
                  }
                  if (property.type === "checkbox") {
                    return (
                      <p key={property.id} className="text-sm">
                        {property.name}: {value?.boolValue ? "Sí" : "No"}
                      </p>
                    );
                  }
                  return (
                    <ActionForm
                      key={property.id}
                      action={setRowValueAction}
                      successMessage="Campo actualizado."
                      skeletonRows={1}
                      resetOnSuccess={false}
                    >
                      <input type="hidden" name="rowId" value={row.id} />
                      <input type="hidden" name="propertyId" value={property.id} />
                      <input type="hidden" name="type" value={property.type} />
                      <input
                        className="field"
                        name="value"
                        type={
                          property.type === "number"
                            ? "number"
                            : property.type === "date"
                              ? "date"
                              : "text"
                        }
                        defaultValue={
                          property.type === "number"
                            ? (value?.numberValue ?? "")
                            : (value?.textValue ?? "")
                        }
                        placeholder={property.name}
                      />
                      <SubmitButton className="btn btn-ghost w-full">
                        Guardar {property.name}
                      </SubmitButton>
                    </ActionForm>
                  );
                })}
              </article>
            ))}
          </div>
        ) : null}

        {vista === "campos" ? (
          <>
            <section className="space-y-2">
              {board.properties.map((property) => (
                <article key={property.id} className="card">
                  <p className="font-semibold">{property.name}</p>
                  <p className="text-sm text-muted">
                    {LABELS[property.type] ?? property.type}
                  </p>
                </article>
              ))}
            </section>
            <ActionForm
              action={createPropertyAction}
              successMessage="Campo agregado."
              className="card space-y-4"
              skeletonRows={3}
            >
              <h2 className="font-semibold">Nuevo campo</h2>
              <input type="hidden" name="databaseId" value={id} />
              <input className="field" name="name" placeholder="Nombre" required />
              <select className="field" name="type" defaultValue="text">
                {PROPERTY_TYPES.filter((type) => type !== "title" && type !== "time").map(
                  (type) => (
                    <option key={type} value={type}>
                      {LABELS[type]}
                    </option>
                  ),
                )}
              </select>
              <input
                className="field"
                name="options"
                placeholder="Opciones de selección, separadas por coma"
              />
              <SubmitButton>Agregar campo</SubmitButton>
            </ActionForm>
          </>
        ) : null}
      </main>
    </>
  );
}
