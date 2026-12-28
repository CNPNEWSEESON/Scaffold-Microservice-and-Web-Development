import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  schema: "./services/orders/src/db/schema.ts",
  out: "./services/orders/drizzle",
  dbCredentials: {
    url: process.env.ORDERS_DB_PATH ?? "services/orders/data/orders.sqlite",
  },
});
