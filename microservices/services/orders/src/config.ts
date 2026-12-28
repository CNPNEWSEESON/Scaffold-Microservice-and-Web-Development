import { fileURLToPath } from "node:url";

export const config = {
  serviceName: "orders",
  port: Number(process.env.ORDERS_PORT ?? 3102),
  databasePath:
    process.env.ORDERS_DB_PATH ??
    fileURLToPath(new URL("../data/orders.sqlite", import.meta.url)),
};
