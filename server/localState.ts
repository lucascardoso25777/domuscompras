import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import type { Request, Response } from "express";
import { productionSeed } from "./productionSeed";
import { getSupabaseState, saveSupabaseState, supabaseConfigured } from "./supabaseState";

const dataDir = process.env.DOMUS_DATA_DIR || path.resolve(process.cwd(), "data");
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, "domus.sqlite");
const db = new Database(dbPath);
db.pragma("journal_mode = WAL");
db.pragma("busy_timeout = 5000");
db.exec(`
  CREATE TABLE IF NOT EXISTS app_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    data TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

// O SQLite local é ótimo para a operação offline, mas não é versionado no checkpoint.
// Em uma publicação nova, carrega o estado demonstrativo atual para que o dashboard
// publicado comece com os mesmos dados vistos no Preview.
const hasState = db.prepare("SELECT 1 FROM app_state WHERE id = 1").get();
if (!hasState) {
  db.prepare("INSERT INTO app_state (id, data, updated_at) VALUES (1, ?, ?)").run(JSON.stringify(productionSeed), new Date().toISOString());
}

export async function getLocalState(_req: Request, res: Response) {
  if (supabaseConfigured) {
    try {
      const state = await getSupabaseState();
      if (state) return res.json({ data: state, updatedAt: new Date().toISOString(), storage: "supabase" });
    } catch (error) {
      console.warn("[Supabase] leitura indisponível; usando SQLite local:", error instanceof Error ? error.message : error);
    }
  }
  const row = db.prepare("SELECT data, updated_at as updatedAt FROM app_state WHERE id = 1").get() as { data: string; updatedAt: string } | undefined;
  if (!row) return res.json({ data: null, updatedAt: null, storage: "sqlite" });
  try {
    return res.json({ data: JSON.parse(row.data), updatedAt: row.updatedAt, storage: "sqlite" });
  } catch {
    return res.status(500).json({ error: "O arquivo local de dados está corrompido." });
  }
}

export async function saveLocalState(req: Request, res: Response) {
  if (!req.body?.data || typeof req.body.data !== "object") {
    return res.status(400).json({ error: "Dados inválidos." });
  }
  if (supabaseConfigured) {
    try {
      await saveSupabaseState(req.body.data);
      return res.json({ ok: true, updatedAt: new Date().toISOString(), storage: "supabase" });
    } catch (error) {
      console.warn("[Supabase] gravação indisponível; usando SQLite local:", error instanceof Error ? error.message : error);
    }
  }
  const serialized = JSON.stringify(req.body.data);
  if (serialized.length > 10_000_000) return res.status(413).json({ error: "Dados excedem o limite permitido." });
  const updatedAt = new Date().toISOString();
  db.prepare(`INSERT INTO app_state (id, data, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`).run(serialized, updatedAt);
  return res.json({ ok: true, updatedAt, storage: "sqlite" });
}

export async function localHealth(_req: Request, res: Response) {
  if (supabaseConfigured) {
    try {
      const state = await getSupabaseState();
      if (state) return res.json({ status: "ok", storage: "supabase", hasData: true, counts: { works: state.works.length, suppliers: state.suppliers.length, purchases: state.purchases.length, materials: state.materials.length } });
    } catch (error) {
      return res.status(503).json({ status: "degraded", storage: "supabase", error: error instanceof Error ? error.message : "Supabase indisponível" });
    }
  }
  const row = db.prepare("SELECT updated_at as updatedAt FROM app_state WHERE id = 1").get() as { updatedAt: string } | undefined;
  return res.json({ status: "ok", storage: "sqlite", databasePath: dbPath, hasData: Boolean(row), updatedAt: row?.updatedAt ?? null });
}
