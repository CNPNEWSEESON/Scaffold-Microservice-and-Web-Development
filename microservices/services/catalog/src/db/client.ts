import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { config } from "../config";

mkdirSync(dirname(config.databasePath), { recursive: true });

export const sqlite = new Database(config.databasePath);
sqlite.run("PRAGMA foreign_keys = ON");

export const db = drizzle({ client: sqlite });
