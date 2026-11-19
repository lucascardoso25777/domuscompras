export type Status = "Solicitada" | "Em cotação" | "Aguardando aprovação" | "Aprovada" | "Comprada" | "Em transporte" | "Recebida" | "Cancelada";
export type Priority = "Alta" | "Média" | "Baixa";
export type MaterialStatus = "Faltando" | "Solicitado" | "Comprado" | "Em transporte" | "Recebido";
export type WorkStatus = "Em andamento" | "Planejamento" | "Concluída";

export type Purchase = { id: number; code: string; obra: string; fornecedor: string; item: string; quantity: number; unit: string; priority: Priority; status: Status; requestDate: string; neededDate: string; deliveryDate: string; receivedDate?: string; value: number; note: string };
export type Work = { id: number; name: string; address: string; responsible: string; status: WorkStatus };
export type Supplier = { id: number; name: string; contact: string; city: string; category: string; rating: number; deliveries: number };
export type Material = { id: number; obra: string; item: string; quantity: number; unit: string; status: MaterialStatus; neededDate: string; note: string };
export type Store = { purchases: Purchase[]; works: Work[]; suppliers: Supplier[]; materials: Material[] };
