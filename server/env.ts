import { loadEnvConfig } from "@next/env";

// Next.js loads .env itself, but only in app.prepare(), after the database module
// has already read DATABASE_URL. Load it first in development. Production takes
// its settings from the real environment, as before.
export function loadDevEnv(dir: string = process.cwd()): void {
  const env = process.env as Record<string, string | undefined>;
  if (env.NODE_ENV === "production" || process.argv.includes("--prod")) return;

  // .env.example sets NODE_ENV=production for Docker; that must not switch
  // `npm run dev` to a production server.
  const nodeEnv = env.NODE_ENV;
  loadEnvConfig(dir, true);
  if (nodeEnv === undefined) delete env.NODE_ENV;
  else env.NODE_ENV = nodeEnv;
}

loadDevEnv();
