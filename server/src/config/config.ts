import * as dotenv from "dotenv";

dotenv.config();

export const config = {
  port: process.env.PORT || 3000,
  databaseUrl: process.env.DATABASE_URL!,
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET!,
  cookieSecret: process.env.COOKIE_SECRET!,
  googleApiKey: process.env.GOOGLE_API_KEY!,
  corsOrigin:
    process.env.NODE_ENV === "production" ? "your-production-url" : "*",
};
