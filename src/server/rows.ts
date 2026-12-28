import "server-only";

import { and, asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { properties, rowValues, rows, timeEntries } from "@/db/schema";
import {
  getDatabaseBundle,
  getProperties,
  requireDatabase,
} from "@/server/databases";

export async function getRows(userId: string, databaseId: string) {
  await requireDatabase(userId, databaseId);
  return db
    .select()
    .from(rows)
    .where(and(eq(rows.userId, userId), eq(rows.databaseId, databaseId)))
    .orderBy(asc(rows.position), asc(rows.createdAt));
}

export async function getRow(userId: string, rowId: string) {
  const [row] = await db
    .select()
    .from(rows)
    .where(and(eq(rows.userId, userId), eq(rows.id, rowId)))
    .limit(1);
  return row ?? null;
}

export async function requireRow(userId: string, rowId: string) {
  const row = await getRow(userId, rowId);
  if (!row) throw new Error("Post-it no encontrado.");
  return row;
}

async function upsertValue(
  rowId: string,
  propertyId: string,
  value: {
    textValue?: string | null;
    numberValue?: number | null;
    boolValue?: boolean | null;
  },
) {
  await db
    .insert(rowValues)
    .values({
      rowId,
      propertyId,
      textValue: value.textValue ?? null,
      numberValue: value.numberValue ?? null,
      boolValue: value.boolValue ?? null,
    })
    .onConflictDoUpdate({
      target: [rowValues.rowId, rowValues.propertyId],
      set: {
        textValue: value.textValue ?? null,
        numberValue: value.numberValue ?? null,
        boolValue: value.boolValue ?? null,
      },
    });
}

export async function createRow(
  userId: string,
  databaseId: string,
  title: string,
) {
  const propertyRows = await getProperties(userId, databaseId);
  const titleProperty = propertyRows.find((property) => property.type === "title");
  const statusProperty = propertyRows.find((property) => property.type === "select");
  const doneProperty = propertyRows.find((property) => property.type === "checkbox");
  if (!titleProperty) throw new Error("La base no tiene campo de título.");

  const current = await getRows(userId, databaseId);
  const [row] = await db
    .insert(rows)
    .values({
      userId,
      databaseId,
      position: current.length,
    })
    .returning();

  await upsertValue(row.id, titleProperty.id, { textValue: title });
  if (doneProperty) {
    await upsertValue(row.id, doneProperty.id, { boolValue: false });
  }
  if (statusProperty) {
    const bundle = await getDatabaseBundle(userId, databaseId);
    const first = bundle.optionsByProperty[statusProperty.id]?.[0];
    if (first) {
      await upsertValue(row.id, statusProperty.id, { textValue: first.id });
    }
  }

  return row;
}

export async function setRowValue(
  userId: string,
  rowId: string,
  propertyId: string,
  raw: string | boolean | number | null,
) {
  const row = await requireRow(userId, rowId);
  const [property] = await db
    .select()
    .from(properties)
    .where(
      and(
        eq(properties.id, propertyId),
        eq(properties.userId, userId),
        eq(properties.databaseId, row.databaseId),
      ),
    )
    .limit(1);
  if (!property) throw new Error("Campo no encontrado.");
  if (property.type === "time") {
    throw new Error("El tiempo se registra con el timer.");
  }

  if (property.type === "checkbox") {
    await upsertValue(rowId, propertyId, { boolValue: Boolean(raw) });
  } else if (property.type === "number") {
    const numberValue =
      raw === null || raw === "" ? null : Number(raw);
    await upsertValue(rowId, propertyId, { numberValue });
  } else {
    await upsertValue(rowId, propertyId, {
      textValue: raw == null ? null : String(raw),
    });
  }

  await db
    .update(rows)
    .set({ updatedAt: new Date() })
    .where(and(eq(rows.id, rowId), eq(rows.userId, userId)));
}

export async function toggleRowDone(userId: string, rowId: string) {
  const row = await requireRow(userId, rowId);
  const bundle = await getDatabaseBundle(userId, row.databaseId);
  const doneProperty = bundle.properties.find((property) => property.type === "checkbox");
  const statusProperty = bundle.properties.find((property) => property.type === "select");
  if (!doneProperty) throw new Error("La base no tiene campo Hecho.");

  const [current] = await db
    .select()
    .from(rowValues)
    .where(
      and(eq(rowValues.rowId, rowId), eq(rowValues.propertyId, doneProperty.id)),
    )
    .limit(1);
  const nextDone = !current?.boolValue;
  await upsertValue(rowId, doneProperty.id, { boolValue: nextDone });

  if (statusProperty) {
    const options = bundle.optionsByProperty[statusProperty.id] ?? [];
    const target = nextDone
      ? options.find((option) => option.name === "Hecho") ?? options.at(-1)
      : options.find((option) => option.name === "Haciendo") ?? options[0];
    if (target) {
      await upsertValue(rowId, statusProperty.id, { textValue: target.id });
    }
  }

  return nextDone;
}

export async function moveRowStatus(
  userId: string,
  rowId: string,
  optionId: string,
) {
  const row = await requireRow(userId, rowId);
  const bundle = await getDatabaseBundle(userId, row.databaseId);
  const statusProperty = bundle.properties.find((property) => property.type === "select");
  const doneProperty = bundle.properties.find((property) => property.type === "checkbox");
  if (!statusProperty) throw new Error("La base no tiene campo de estado.");

  const option = (bundle.optionsByProperty[statusProperty.id] ?? []).find(
    (item) => item.id === optionId,
  );
  if (!option) throw new Error("Esa columna no existe.");

  await upsertValue(rowId, statusProperty.id, { textValue: option.id });
  if (doneProperty) {
    await upsertValue(rowId, doneProperty.id, {
      boolValue: option.name === "Hecho",
    });
  }
}

export async function getBoard(userId: string, databaseId: string) {
  const bundle = await getDatabaseBundle(userId, databaseId);
  const rowItems = await getRows(userId, databaseId);
  const rowIds = rowItems.map((row) => row.id);

  const values = rowIds.length
    ? await db
        .select()
        .from(rowValues)
        .where(inArray(rowValues.rowId, rowIds))
    : [];

  const minutes = rowIds.length
    ? await db
        .select({
          rowId: timeEntries.rowId,
          minutes: sql<number>`coalesce(sum(${timeEntries.minutes}), 0)`,
        })
        .from(timeEntries)
        .where(
          and(eq(timeEntries.userId, userId), inArray(timeEntries.rowId, rowIds)),
        )
        .groupBy(timeEntries.rowId)
    : [];

  const minutesByRow = Object.fromEntries(
    minutes.map((item) => [item.rowId, Number(item.minutes)]),
  );

  return {
    ...bundle,
    rows: rowItems.map((row) => ({
      ...row,
      minutes: minutesByRow[row.id] ?? 0,
      values: Object.fromEntries(
        values
          .filter((value) => value.rowId === row.id)
          .map((value) => [value.propertyId, value]),
      ),
    })),
  };
}
