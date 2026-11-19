import type { Store } from "./types";

import { SUPABASE_KEY, SUPABASE_URL } from "./supabaseConfig";

const url = SUPABASE_URL.replace(/\/$/, "");
const key = SUPABASE_KEY;

export const supabaseConfigured = Boolean(url && key);

type Row = Record<string, unknown>;

const headers = () => ({
  apikey: key ?? "",
  Authorization: `Bearer ${key ?? ""}`,
  "Content-Type": "application/json",
});

async function request(path: string, init: RequestInit = {}) {
  if (!url || !key) throw new Error("Supabase não configurado.");
  const response = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: { ...headers(), ...(init.headers ?? {}) },
  });
  if (!response.ok) throw new Error(`Supabase ${response.status}: ${await response.text()}`);
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

const idNumber = (value: unknown) => Number(value);
const text = (value: unknown) => String(value ?? "");
const date = (value: unknown) => text(value).slice(0, 10);

export async function getSupabaseState(): Promise<Store | null> {
  if (!supabaseConfigured) return null;
  const [works, suppliers, purchases, materials] = await Promise.all([
    request("obras?select=*&order=id"),
    request("fornecedores?select=*&order=id"),
    request("compras?select=*&order=id"),
    request("materiais?select=*&order=id"),
  ]) as [Row[], Row[], Row[], Row[]];
  const worksById = new Map(works.map(row => [idNumber(row.id), text(row.name)]));
  const suppliersById = new Map(suppliers.map(row => [idNumber(row.id), text(row.name)]));
  return {
    works: works.map(row => ({ id: idNumber(row.id), name: text(row.name), address: text(row.address), responsible: text(row.responsible), status: row.status as Store["works"][number]["status"] })),
    suppliers: suppliers.map(row => ({ id: idNumber(row.id), name: text(row.name), contact: text(row.contact), city: text(row.city), category: text(row.category), rating: Number(row.rating ?? 0), deliveries: Number(row.deliveries ?? 0) })),
    purchases: purchases.map(row => ({ id: idNumber(row.id), code: text(row.code), obra: worksById.get(idNumber(row.obra_id)) ?? text(row.obra_nome), fornecedor: suppliersById.get(idNumber(row.fornecedor_id)) ?? text(row.fornecedor_nome), item: text(row.item), quantity: Number(row.quantity ?? 0), unit: text(row.unit), priority: row.priority as Store["purchases"][number]["priority"], status: row.status as Store["purchases"][number]["status"], requestDate: date(row.request_date), neededDate: date(row.needed_date), deliveryDate: date(row.delivery_date), receivedDate: row.received_date ? date(row.received_date) : undefined, value: Number(row.value ?? 0), note: text(row.note) })),
    materials: materials.map(row => ({ id: idNumber(row.id), obra: worksById.get(idNumber(row.obra_id)) ?? text(row.obra_nome), item: text(row.item), quantity: Number(row.quantity ?? 0), unit: text(row.unit), status: row.status as Store["materials"][number]["status"], neededDate: date(row.needed_date), note: text(row.note) })),
  };
}

async function upsert(table: string, rows: Row[]) {
  if (!rows.length) return;
  await request(table, { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows) });
}

async function deleteMissing(table: string, ids: number[]) {
  if (!ids.length) {
    await request(`${table}?id=not.is.null`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    return;
  }
  await request(`${table}?id=not.in.(${ids.join(",")})`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
}

export async function saveSupabaseState(store: Store) {
  if (!supabaseConfigured) throw new Error("Supabase não configurado.");
  const workIds = new Map(store.works.map(work => [work.name, work.id]));
  const supplierIds = new Map(store.suppliers.map(supplier => [supplier.name, supplier.id]));
  await upsert("obras", store.works.map(work => ({ id: work.id, name: work.name, address: work.address, responsible: work.responsible, status: work.status })));
  await upsert("fornecedores", store.suppliers.map(supplier => ({ id: supplier.id, name: supplier.name, contact: supplier.contact, city: supplier.city, category: supplier.category, rating: supplier.rating, deliveries: supplier.deliveries })));
  await upsert("compras", store.purchases.map(purchase => ({ id: purchase.id, code: purchase.code, obra_id: workIds.get(purchase.obra) ?? null, fornecedor_id: supplierIds.get(purchase.fornecedor) ?? null, obra_nome: purchase.obra, fornecedor_nome: purchase.fornecedor, item: purchase.item, quantity: purchase.quantity, unit: purchase.unit, priority: purchase.priority, status: purchase.status, request_date: purchase.requestDate, needed_date: purchase.neededDate, delivery_date: purchase.deliveryDate, received_date: purchase.receivedDate ?? null, value: purchase.value, note: purchase.note })));
  await upsert("materiais", store.materials.map(material => ({ id: material.id, obra_id: workIds.get(material.obra) ?? null, obra_nome: material.obra, item: material.item, quantity: material.quantity, unit: material.unit, status: material.status, needed_date: material.neededDate, note: material.note })));
  await deleteMissing("materiais", store.materials.map(item => item.id));
  await deleteMissing("compras", store.purchases.map(item => item.id));
  await deleteMissing("obras", store.works.map(item => item.id));
  await deleteMissing("fornecedores", store.suppliers.map(item => item.id));
}
