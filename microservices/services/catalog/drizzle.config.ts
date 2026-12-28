import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./services/catalog/src/db/schema.ts",
  out: "./services/catalog/drizzle",
  dbCredentials: {
    url: process.env.CATALOG_DB_PATH ?? "services/catalog/data/catalog.sqlite",
  },
});
