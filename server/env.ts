import { loadEnvConfig } from "@next/env";

// Next.js loads .env itself, but only in app.prepare(), after the database module
// has already read DATABASE_URL. Load it first for `npm run dev` and `npm start`
// (--prod). The Docker image runs this server with NODE_ENV=production and no
// --prod: it takes its settings from the real environment, so leave it alone.
export function loadEnvFile(dir: string = process.cwd()): void {
  const env = process.env as Record<string, string | undefined>;
  const prod = process.argv.includes("--prod");
  if (env.NODE_ENV === "production" && !prod) return;

  // .env.example sets NODE_ENV=production for Docker; that must not switch
  // `npm run dev` to a production server.
  const nodeEnv = env.NODE_ENV;
  loadEnvConfig(dir, !prod);
  if (nodeEnv === undefined) delete env.NODE_ENV;
  else env.NODE_ENV = nodeEnv;
}

loadEnvFile();
