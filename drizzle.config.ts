import { defineConfig } from "drizzle-kit";

// O drizzle-kit não lê o .env.local sozinho.
try {
  process.loadEnvFile(".env.local");
} catch {
  // Sem o arquivo (na Vercel, por exemplo), valem as variáveis do ambiente.
}

export default defineConfig({
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
