
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import * as schema from './schema';
import * as dotenv from 'dotenv';
dotenv.config();

const db: NeonHttpDatabase<typeof schema> = drizzle(process.env.DATABASE_URL!, { schema });

export default db;