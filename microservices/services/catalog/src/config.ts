import { fileURLToPath } from "node:url";

export const config = {
  serviceName: "catalog",
  port: Number(process.env.CATALOG_PORT ?? 3101),
  databasePath:
    process.env.CATALOG_DB_PATH ??
    fileURLToPath(new URL("../data/catalog.sqlite", import.meta.url)),
};
