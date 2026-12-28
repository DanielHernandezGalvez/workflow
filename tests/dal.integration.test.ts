import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { db, pool } from "@/db";
import { databases, dates, pages, user } from "@/db/schema";
import { createDatabase, createProperty, ensureWorkspace } from "@/server/databases";
import { createDate, getUpcomingDates } from "@/server/dates";
import {
  createRow,
  getBoard,
  moveRowStatus,
  toggleRowDone,
} from "@/server/rows";
import {
  addManualTime,
  getRunningTimer,
  startTimer,
  stopTimer,
} from "@/server/timer";


const marker = `TEST-WS-${Date.now()}`;

describe("DAL del espacio", () => {
  let userId = "";
  let databaseId = "";
  let rowId = "";
  let dateTitle = "";

  beforeAll(async () => {
    const [row] = await db.select({ id: user.id }).from(user).limit(1);
    if (!row) {
      throw new Error("No hay usuario en la base para las pruebas de integración.");
    }
    userId = row.id;
    const running = await getRunningTimer(userId);
    if (running) await stopTimer(userId);
  });

  afterAll(async () => {
    if (databaseId) {
      await db.delete(databases).where(eq(databases.id, databaseId));
    }
    if (dateTitle) {
      await db.delete(dates).where(eq(dates.title, dateTitle));
    }
    await db.delete(pages).where(eq(pages.title, marker));
    await pool.end();
  });

  it("crea el espacio demo y una base con campos propios", async () => {
    const workspace = await ensureWorkspace(userId);
    expect(workspace.databases.length).toBeGreaterThan(0);

    const database = await createDatabase(userId, { name: marker });
    databaseId = database.id;
    await createProperty(userId, {
      databaseId,
      name: "Cliente",
      type: "text",
    });

    const board = await getBoard(userId, databaseId);
    expect(board.properties.map((property) => property.name)).toEqual(
      expect.arrayContaining(["Título", "Estado", "Hecho", "Tiempo", "Cliente"]),
    );
  });

  it("crea un post-it, lo mueve y lo marca hecho", async () => {
    const row = await createRow(userId, databaseId, `${marker} postit`);
    rowId = row.id;
    let board = await getBoard(userId, databaseId);
    const status = board.properties.find((property) => property.type === "select");
    const doing = (board.optionsByProperty[status!.id] ?? []).find(
      (option) => option.name === "Haciendo",
    );
    await moveRowStatus(userId, rowId, doing!.id);

    board = await getBoard(userId, databaseId);
    const moved = board.rows.find((item) => item.id === rowId);
    expect(moved?.values[status!.id]?.textValue).toBe(doing!.id);

    const done = await toggleRowDone(userId, rowId);
    expect(done).toBe(true);
    board = await getBoard(userId, databaseId);
    const finished = board.rows.find((item) => item.id === rowId);
    const doneProperty = board.properties.find((property) => property.type === "checkbox");
    expect(finished?.values[doneProperty!.id]?.boolValue).toBe(true);
  });

  it("registra timer y horas manuales en el post-it", async () => {
    await startTimer(userId, rowId);
    expect((await getRunningTimer(userId))?.rowId).toBe(rowId);
    await stopTimer(userId);
    await addManualTime(userId, { rowId, hours: 1, minutes: 15 });

    const board = await getBoard(userId, databaseId);
    const item = board.rows.find((row) => row.id === rowId);
    expect((item?.minutes ?? 0) >= 75).toBe(true);
  });

  it("guarda una fecha de dominio", async () => {
    dateTitle = `${marker} dominio`;
    const occursOn = new Date().toISOString().slice(0, 10);
    await createDate(userId, {
      title: dateTitle,
      kind: "dominio",
      occursOn,
    });
    const upcoming = await getUpcomingDates(userId, 30);
    expect(upcoming.some((item) => item.title === dateTitle)).toBe(true);
  });
});
