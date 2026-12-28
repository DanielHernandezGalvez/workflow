import { pool } from "./index";

async function seed() {
  console.log("El espacio se crea al entrar cada usuario.");
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
