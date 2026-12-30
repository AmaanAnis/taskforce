import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("Add DATABASE_URL to the server environment");
}

// Reuse one connection across dev-server reloads so they do not pile up.
const globalForDb = globalThis as unknown as { pgClient?: postgres.Sql };

const client =
  globalForDb.pgClient ??
  postgres(databaseUrl, {
    prepare: false, // the transaction pooler does not support prepared statements
    max: 1, // one connection per instance, the pooler does the sharing
    ssl: "require",
  });

if (process.env.NODE_ENV !== "production") globalForDb.pgClient = client;

export const db = drizzle({ client, schema });
