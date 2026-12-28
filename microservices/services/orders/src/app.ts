import { basename } from "node:path";
import { config } from "./config";
import { sqlite } from "./db/client";

export function handleRequest(request: Request): Response {
  const { pathname } = new URL(request.url);

  if (request.method !== "GET" || pathname !== "/health") {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const info = {
    service: config.serviceName,
    database: basename(config.databasePath),
  };

  try {
    sqlite.query("SELECT 1 AS ready").get();
    return Response.json({ status: "ok", ...info });
  } catch (error) {
    console.error(error);
    return Response.json({ status: "error", ...info }, { status: 503 });
  }
}
