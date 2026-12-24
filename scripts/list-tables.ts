import pg from "pg";

async function main() {
  const client = new pg.Client({
    connectionString:
      process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL,
  });

  await client.connect();
  const result = await client.query<{ tablename: string }>(
    "select tablename from pg_tables where schemaname = 'public' order by 1",
  );
  console.log(result.rows.map((row) => row.tablename).join(",") || "(empty)");
  await client.end();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "query failed");
  process.exitCode = 1;
});
