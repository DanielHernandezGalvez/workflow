import { db, pool } from "./index";
import { technologies } from "./schema";
import { TECHNOLOGY_CATALOG } from "../lib/constants";

async function seed() {
  const existing = await db.select().from(technologies);
  if (existing.length === 0) {
    await db.insert(technologies).values([...TECHNOLOGY_CATALOG]);
    console.log("Catálogo de tecnologías creado.");
  } else {
    console.log("El catálogo de tecnologías ya existe.");
  }
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
