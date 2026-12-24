import { attachDatabasePool } from "@vercel/functions";
import { config } from "dotenv";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

config({ path: [".env.local", ".env"], quiet: true });

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
attachDatabasePool(pool);

pool.on("error", (error) => {
  console.error("Postgres pool error:", error.message);
});

export const db = drizzle(pool, { schema });
export { pool };
