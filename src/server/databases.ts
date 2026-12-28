import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  databases,
  properties,
  propertyOptions,
} from "@/db/schema";
import { DEFAULT_STATUS_OPTIONS, PROPERTY_TYPES } from "@/lib/constants";
import { createPage, getPages } from "@/server/pages";

export async function getDatabases(userId: string) {
  return db
    .select()
    .from(databases)
    .where(eq(databases.userId, userId))
    .orderBy(asc(databases.name));
}

export async function getDatabase(userId: string, databaseId: string) {
  const [database] = await db
    .select()
    .from(databases)
    .where(and(eq(databases.userId, userId), eq(databases.id, databaseId)))
    .limit(1);
  return database ?? null;
}

export async function requireDatabase(userId: string, databaseId: string) {
  const database = await getDatabase(userId, databaseId);
  if (!database) throw new Error("Base no encontrada.");
  return database;
}

export async function getProperties(userId: string, databaseId: string) {
  await requireDatabase(userId, databaseId);
  return db
    .select()
    .from(properties)
    .where(
      and(eq(properties.userId, userId), eq(properties.databaseId, databaseId)),
    )
    .orderBy(asc(properties.position));
}

export async function getPropertyOptions(userId: string, propertyId: string) {
  return db
    .select()
    .from(propertyOptions)
    .where(
      and(
        eq(propertyOptions.userId, userId),
        eq(propertyOptions.propertyId, propertyId),
      ),
    )
    .orderBy(asc(propertyOptions.position));
}

export async function getDatabaseBundle(userId: string, databaseId: string) {
  const database = await requireDatabase(userId, databaseId);
  const propertyRows = await getProperties(userId, databaseId);
  const options = await Promise.all(
    propertyRows
      .filter((property) => property.type === "select")
      .map(async (property) => ({
        propertyId: property.id,
        options: await getPropertyOptions(userId, property.id),
      })),
  );

  return {
    database,
    properties: propertyRows,
    optionsByProperty: Object.fromEntries(
      options.map((item) => [item.propertyId, item.options]),
    ),
  };
}

async function addDefaultProperties(userId: string, databaseId: string) {
  const defaults = [
    { name: "Título", type: "title" },
    { name: "Estado", type: "select" },
    { name: "Hecho", type: "checkbox" },
    { name: "Tiempo", type: "time" },
    { name: "Fecha límite", type: "date" },
  ] as const;

  for (const [index, item] of defaults.entries()) {
    const [property] = await db
      .insert(properties)
      .values({
        userId,
        databaseId,
        name: item.name,
        type: item.type,
        position: index,
      })
      .returning();

    if (item.type === "select") {
      await db.insert(propertyOptions).values(
        DEFAULT_STATUS_OPTIONS.map((option, optionIndex) => ({
          userId,
          propertyId: property.id,
          name: option.name,
          color: option.color,
          position: optionIndex,
        })),
      );
    }
  }
}

export async function createDatabase(
  userId: string,
  input: { name: string; pageId?: string | null },
) {
  const [database] = await db
    .insert(databases)
    .values({
      userId,
      name: input.name,
      pageId: input.pageId,
    })
    .returning();
  await addDefaultProperties(userId, database.id);
  return database;
}

export async function createProperty(
  userId: string,
  input: {
    databaseId: string;
    name: string;
    type: string;
    options?: string[];
  },
) {
  await requireDatabase(userId, input.databaseId);
  if (!PROPERTY_TYPES.includes(input.type as (typeof PROPERTY_TYPES)[number])) {
    throw new Error("Ese tipo de campo no existe.");
  }
  if (input.type === "title" || input.type === "time") {
    const existing = await getProperties(userId, input.databaseId);
    if (existing.some((property) => property.type === input.type)) {
      throw new Error("Ese campo ya existe en la base.");
    }
  }

  const current = await getProperties(userId, input.databaseId);
  const [property] = await db
    .insert(properties)
    .values({
      userId,
      databaseId: input.databaseId,
      name: input.name,
      type: input.type,
      position: current.length,
    })
    .returning();

  if (input.type === "select") {
    const names = (input.options ?? [])
      .map((item) => item.trim())
      .filter(Boolean);
    if (!names.length) throw new Error("Agrega al menos una opción.");
    await db.insert(propertyOptions).values(
      names.map((name, index) => ({
        userId,
        propertyId: property.id,
        name,
        position: index,
      })),
    );
  }

  return property;
}

export async function ensureWorkspace(userId: string) {
  const [pageRows, databaseRows] = await Promise.all([
    getPages(userId),
    getDatabases(userId),
  ]);

  let page = pageRows[0];
  if (!page) {
    page = await createPage(userId, {
      title: "Espacio",
      icon: "N",
      notes: "Tableros, post-its y tiempo de desarrollo.",
    });
  }

  if (databaseRows.length === 0) {
    await createDatabase(userId, {
      name: "Sitios Wolf",
      pageId: page.id,
    });
  }

  return {
    pages: await getPages(userId),
    databases: await getDatabases(userId),
  };
}
