import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const sql = neon(
  "postgresql://neondb_owner:npg_chO5oBRfj1EC@ep-lingering-term-aip5iwgm-pooler.c-4.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require",
);
const db = drizzle(sql, { schema });

export default db;
