import {
  AlertTriangle,
  BarChart3,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Download,
  FileText,
  LayoutDashboard,
  Menu,
  PackageCheck,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Store,
  Trash2,
  Truck,
  Users,
  X,
} from "lucide-react";
import { Bar, BarChart as RechartsBarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FormEvent, useEffect, useMemo, useState } from "react";

type View = "dashboard" | "compras" | "materiais" | "obras" | "fornecedores" | "relatorios";
type Status = "Solicitada" | "Em cotação" | "Aguardando aprovação" | "Aprovada" | "Comprada" | "Em transporte" | "Recebida" | "Cancelada";
type Priority = "Alta" | "Média" | "Baixa";
type MaterialStatus = "Faltando" | "Solicitado" | "Comprado" | "Em transporte" | "Recebido";

type Purchase = {
  id: number;
  code: string;
  obra: string;
  fornecedor: string;
  item: string;
  quantity: number;
  unit: string;
  priority: Priority;
  status: Status;
  requestDate: string;
  neededDate: string;
  deliveryDate: string;
  receivedDate?: string;
  value: number;
  note: string;
};

type Work = { id: number; name: string; address: string; responsible: string; status: "Em andamento" | "Planejamento" | "Concluída" };
type Supplier = { id: number; name: string; contact: string; city: string; category: string; rating: number; deliveries: number };
type Material = { id: number; obra: string; item: string; quantity: number; unit: string; status: MaterialStatus; neededDate: string; note: string };
type Store = { purchases: Purchase[]; works: Work[]; suppliers: Supplier[]; materials: Material[] };

const STORAGE_KEY = "domus-compras-v1";
const STATUSES: Status[] = ["Solicitada", "Em cotação", "Aguardando aprovação", "Aprovada", "Comprada", "Em transporte", "Recebida", "Cancelada"];
const PRIORITIES: Priority[] = ["Alta", "Média", "Baixa"];
const MATERIAL_STATUSES: MaterialStatus[] = ["Faltando", "Solicitado", "Comprado", "Em transporte", "Recebido"];

const initialData: Store = {
  purchases: [
    { id: 1, code: "CP-2026-041", obra: "Residencial Serra Verde", fornecedor: "Minas Concreto", item: "Cimento CP II 50kg", quantity: 300, unit: "sacos", priority: "Alta", status: "Em transporte", requestDate: "2026-11-03", neededDate: "2026-11-10", deliveryDate: "2026-11-09", value: 13_950, note: "Material para fundação do módulo 04." },
    { id: 2, code: "CP-2026-040", obra: "Chalés Lagoa Clara", fornecedor: "Aço Forte", item: "Vergalhão CA-50 10mm", quantity: 80, unit: "barras", priority: "Alta", status: "Aguardando aprovação", requestDate: "2026-11-05", neededDate: "2026-11-12", deliveryDate: "2026-11-14", value: 7_840, note: "Comparar com cotação anterior antes de aprovar." },
    { id: 3, code: "CP-2026-039", obra: "Residencial Serra Verde", fornecedor: "Ferramentas BH", item: "Parafusadeira de impacto", quantity: 2, unit: "unidades", priority: "Média", status: "Aprovada", requestDate: "2026-11-04", neededDate: "2026-11-15", deliveryDate: "2026-11-13", value: 2_498, note: "Equipamento compartilhado entre as frentes." },
    { id: 4, code: "CP-2026-038", obra: "Vale do Sol", fornecedor: "Minas Concreto", item: "Areia média lavada", quantity: 12, unit: "m³", priority: "Média", status: "Comprada", requestDate: "2026-11-01", neededDate: "2026-11-08", deliveryDate: "2026-11-07", value: 2_760, note: "Entrega parcial autorizada." },
    { id: 5, code: "CP-2026-037", obra: "Chalés Lagoa Clara", fornecedor: "Madeira & Cia", item: "Kit portas internas", quantity: 18, unit: "kits", priority: "Baixa", status: "Recebida", requestDate: "2026-10-20", neededDate: "2026-11-04", deliveryDate: "2026-11-03", receivedDate: "2026-11-03", value: 9_180, note: "Conferido pela equipe da obra." },
  { id: 6, code: "CP-2026-036", obra: "Vale do Sol", fornecedor: "Hidra Minas", item: "Tubos e conexões hidráulicas", quantity: 1, unit: "lote", priority: "Alta", status: "Em cotação", requestDate: "2026-11-06", neededDate: "2026-11-11", deliveryDate: "2026-11-12", value: 4_600, note: "Aguardando segunda cotação." },
  { id: 7, code: "CP-2026-035", obra: "Residencial Serra Verde", fornecedor: "Aço Forte", item: "Tela soldada Q-92", quantity: 24, unit: "unidades", priority: "Baixa", status: "Solicitada", requestDate: "2026-11-07", neededDate: "2026-11-18", deliveryDate: "2026-11-19", value: 3_240, note: "Pedido aberto pelo encarregado." },
  { id: 8, code: "CP-2026-034", obra: "Chalés Lagoa Clara", fornecedor: "Minas Concreto", item: "Bloco estrutural 14x19x39", quantity: 1_200, unit: "unidades", priority: "Alta", status: "Aguardando aprovação", requestDate: "2026-10-28", neededDate: "2026-11-06", deliveryDate: "2026-11-08", value: 6_360, note: "Atraso na decisão está impactando a alvenaria." },
],
  works: [
    { id: 1, name: "Residencial Serra Verde", address: "Pedro Leopoldo · MG", responsible: "Marcos Andrade", status: "Em andamento" },
    { id: 2, name: "Chalés Lagoa Clara", address: "Jaboticatubas · MG", responsible: "Juliana Reis", status: "Em andamento" },
    { id: 3, name: "Vale do Sol", address: "Lagoa Santa · MG", responsible: "Rafael Lima", status: "Planejamento" },
  ],
  suppliers: [
    { id: 1, name: "Minas Concreto", contact: "(31) 3344-2081", city: "Pedro Leopoldo", category: "Materiais básicos", rating: 4.8, deliveries: 26 },
    { id: 2, name: "Aço Forte", contact: "(31) 3122-9034", city: "Contagem", category: "Aço e ferragens", rating: 4.4, deliveries: 18 },
    { id: 3, name: "Ferramentas BH", contact: "(31) 99812-4403", city: "Belo Horizonte", category: "Equipamentos", rating: 4.7, deliveries: 12 },
    { id: 4, name: "Madeira & Cia", contact: "(31) 3661-7410", city: "Sete Lagoas", category: "Madeira e esquadrias", rating: 4.2, deliveries: 9 },
    { id: 5, name: "Hidra Minas", contact: "(31) 3221-1198", city: "Belo Horizonte", category: "Hidráulica", rating: 4.5, deliveries: 14 },
  ],
  materials: [
    { id: 1, obra: "Residencial Serra Verde", item: "Vergalhão CA-50 10mm", quantity: 120, unit: "barras", status: "Faltando", neededDate: "2026-11-18", note: "Material necessário para a fundação." },
    { id: 2, obra: "Residencial Serra Verde", item: "Cimento CP II 50kg", quantity: 300, unit: "sacos", status: "Em transporte", neededDate: "2026-11-10", note: "Fundação do módulo 04." },
    { id: 3, obra: "Residencial Serra Verde", item: "Tela soldada Q-92", quantity: 24, unit: "unidades", status: "Solicitado", neededDate: "2026-11-18", note: "Pedido aberto pelo encarregado." },
    { id: 4, obra: "Chalés Lagoa Clara", item: "Bloco estrutural 14x19x39", quantity: 1200, unit: "unidades", status: "Solicitado", neededDate: "2026-11-06", note: "Necessário para alvenaria." },
    { id: 5, obra: "Chalés Lagoa Clara", item: "Kit portas internas", quantity: 18, unit: "kits", status: "Recebido", neededDate: "2026-11-04", note: "Conferido pela equipe da obra." },
    { id: 6, obra: "Vale do Sol", item: "Areia média lavada", quantity: 12, unit: "m³", status: "Comprado", neededDate: "2026-11-08", note: "Entrega parcial autorizada." },
    { id: 7, obra: "Vale do Sol", item: "Tubos e conexões hidráulicas", quantity: 1, unit: "lote", status: "Faltando", neededDate: "2026-11-11", note: "Aguardando cotação." },
  ],
};

const statusClass = (status: Status) => ({
  "Solicitada": "status-solicitada", "Em cotação": "status-cotacao", "Aguardando aprovação": "status-aprovacao", "Aprovada": "status-aprovada", "Comprada": "status-comprada", "Em transporte": "status-transporte", "Recebida": "status-recebida", "Cancelada": "status-cancelada",
}[status]);
const priorityClass = (priority: Priority) => ({ Alta: "priority-alta", Média: "priority-media", Baixa: "priority-baixa" }[priority]);
const materialStatusClass = (status: MaterialStatus) => ({ Faltando: "material-faltando", Solicitado: "material-solicitado", Comprado: "material-comprado", "Em transporte": "material-transporte", Recebido: "material-recebido" }[status]);
const dateBR = (value: string) => value ? new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" }).format(new Date(`${value}T12:00:00`)).replace(" de ", " ") : "—";
const dateLong = () => { const label = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }).format(new Date()); return label.charAt(0).toUpperCase() + label.slice(1); };
const dateInput = (value: Date) => value.toISOString().slice(0, 10);
const money = (value: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
const isOverdue = (purchase: Purchase) => !["Recebida", "Cancelada"].includes(purchase.status) && purchase.deliveryDate < dateInput(new Date());
const loadStore = (): Store => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialData;
    const parsed = JSON.parse(saved) as Partial<Store>;
    return { ...initialData, ...parsed, materials: parsed.materials ?? initialData.materials };
  } catch { return initialData; }
};
const downloadCSV = (filename: string, rows: Array<Array<string | number>>) => {
  const csv = rows.map(row => row.map(cell => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob); const anchor = document.createElement("a");
  anchor.href = url; anchor.download = filename; anchor.click(); URL.revokeObjectURL(url);
};

export default function Home() {
  const [view, setView] = useState<View>("dashboard");
  const [store, setStore] = useState<Store>(() => loadStore());
  const [hydrated, setHydrated] = useState(false);
  const [storageLabel, setStorageLabel] = useState("Conectando ao servidor local...");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const [workFilter, setWorkFilter] = useState("Todas");
  const [supplierFilter, setSupplierFilter] = useState("Todos");
  const [priorityFilter, setPriorityFilter] = useState("Todas");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [modal, setModal] = useState<"purchase" | "work" | "supplier" | "material" | null>(null);
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);
  const [editingWork, setEditingWork] = useState<Work | null>(null);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [editingStatus, setEditingStatus] = useState<Purchase | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch("/api/local/state")
      .then(response => { if (!response.ok) throw new Error("Servidor local indisponível"); return response.json() as Promise<{ data: Store | null }>; })
      .then(payload => {
        if (!mounted) return;
        if (payload.data) setStore({ ...initialData, ...payload.data, materials: payload.data.materials ?? initialData.materials });
        setStorageLabel("Servidor local · SQLite");
        setHydrated(true);
      })
      .catch(() => {
        if (!mounted) return;
        setStorageLabel("Modo local do navegador");
        setHydrated(true);
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    fetch("/api/local/state", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: store }) })
      .then(response => { if (!response.ok) throw new Error("Falha ao salvar"); setStorageLabel("Servidor local · SQLite"); })
      .catch(() => setStorageLabel("Modo local do navegador"));
  }, [store, hydrated]);

  const updateStore = (next: Store) => setStore(next);
  const openNewPurchase = () => { setEditingPurchase(null); setModal("purchase"); };
  const openEditPurchase = (purchase: Purchase) => { setEditingPurchase(purchase); setModal("purchase"); };
  const openNewWork = () => { setEditingWork(null); setModal("work"); };
  const openEditWork = (work: Work) => { setEditingWork(work); setModal("work"); };
  const openNewSupplier = () => { setEditingSupplier(null); setModal("supplier"); };
  const openEditSupplier = (supplier: Supplier) => { setEditingSupplier(supplier); setModal("supplier"); };
  const openNewMaterial = () => { setEditingMaterial(null); setModal("material"); };
  const openEditMaterial = (material: Material) => { setEditingMaterial(material); setModal("material"); };
  const deletePurchase = (purchase: Purchase) => { if (!window.confirm(`Excluir a solicitação ${purchase.code}? Esta ação não pode ser desfeita.`)) return; updateStore({ ...store, purchases: store.purchases.filter(item => item.id !== purchase.id) }); };
  const deleteWork = (work: Work) => { const linked = store.purchases.filter(purchase => purchase.obra === work.name).length; const message = linked ? `A obra ${work.name} possui ${linked} solicitação(ões) vinculada(s). Ela será removida dos cadastros, mas o nome será mantido no histórico das compras. Deseja continuar?` : `Excluir a obra ${work.name}?`; if (!window.confirm(message)) return; updateStore({ ...store, works: store.works.filter(item => item.id !== work.id) }); };
  const deleteSupplier = (supplier: Supplier) => { const linked = store.purchases.filter(purchase => purchase.fornecedor === supplier.name).length; const message = linked ? `O fornecedor ${supplier.name} possui ${linked} solicitação(ões) vinculada(s). Ele será removido dos cadastros, mas o nome será mantido no histórico das compras. Deseja continuar?` : `Excluir o fornecedor ${supplier.name}?`; if (!window.confirm(message)) return; updateStore({ ...store, suppliers: store.suppliers.filter(item => item.id !== supplier.id) }); };
  const saveWork = (work: Work) => { updateStore({ ...store, works: store.works.some(item => item.id === work.id) ? store.works.map(item => item.id === work.id ? work : item) : [work, ...store.works], purchases: editingWork && editingWork.name !== work.name ? store.purchases.map(purchase => purchase.obra === editingWork.name ? { ...purchase, obra: work.name } : purchase) : store.purchases }); setModal(null); setEditingWork(null); };
  const saveSupplier = (supplier: Supplier) => { updateStore({ ...store, suppliers: store.suppliers.some(item => item.id === supplier.id) ? store.suppliers.map(item => item.id === supplier.id ? supplier : item) : [supplier, ...store.suppliers], purchases: editingSupplier && editingSupplier.name !== supplier.name ? store.purchases.map(purchase => purchase.fornecedor === editingSupplier.name ? { ...purchase, fornecedor: supplier.name } : purchase) : store.purchases }); setModal(null); setEditingSupplier(null); };
  const deleteMaterial = (material: Material) => { if (!window.confirm(`Excluir o material ${material.item} da obra ${material.obra}?`)) return; updateStore({ ...store, materials: store.materials.filter(item => item.id !== material.id) }); };
  const saveMaterial = (material: Material) => { updateStore({ ...store, materials: store.materials.some(item => item.id === material.id) ? store.materials.map(item => item.id === material.id ? material : item) : [material, ...store.materials] }); setModal(null); setEditingMaterial(null); };
  const filteredPurchases = useMemo(() => store.purchases.filter(purchase => {
    const query = search.toLowerCase();
    const matchesSearch = !query || [purchase.code, purchase.item, purchase.obra, purchase.fornecedor].some(value => value.toLowerCase().includes(query));
    const matchesPeriod = (!startDate || purchase.requestDate >= startDate) && (!endDate || purchase.requestDate <= endDate);
    return matchesSearch && matchesPeriod && (statusFilter === "Todos" || purchase.status === statusFilter) && (workFilter === "Todas" || purchase.obra === workFilter) && (supplierFilter === "Todos" || purchase.fornecedor === supplierFilter) && (priorityFilter === "Todas" || purchase.priority === priorityFilter);
  }), [store.purchases, search, statusFilter, workFilter, supplierFilter, priorityFilter, startDate, endDate]);

  const metrics = useMemo(() => {
    const open = store.purchases.filter(p => !["Recebida", "Cancelada"].includes(p.status));
    const approval = store.purchases.filter(p => p.status === "Aguardando aprovação");
    const overdue = store.purchases.filter(isOverdue);
    const upcoming = store.purchases.filter(p => !["Recebida", "Cancelada"].includes(p.status) && p.deliveryDate >= dateInput(new Date())).sort((a,b) => a.deliveryDate.localeCompare(b.deliveryDate));
    const purchasedValue = store.purchases.filter(p => p.status !== "Cancelada").reduce((sum, p) => sum + p.value, 0);
    return { open, approval, overdue, upcoming, purchasedValue };
  }, [store.purchases]);

  const changeStatus = (purchase: Purchase, status: Status) => {
    updateStore({ ...store, purchases: store.purchases.map(item => item.id === purchase.id ? { ...item, status, receivedDate: status === "Recebida" ? dateInput(new Date()) : item.receivedDate } : item) });
    setEditingStatus(null);
  };

  const navItems: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "dashboard", label: "Visão geral", icon: LayoutDashboard }, { id: "compras", label: "Compras", icon: ClipboardList }, { id: "materiais", label: "Materiais por obra", icon: PackageCheck }, { id: "obras", label: "Obras", icon: Building2 }, { id: "fornecedores", label: "Fornecedores", icon: Store }, { id: "relatorios", label: "Relatórios", icon: BarChart3 },
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">D</div><div className="brand-copy">DOMUS<small>COMPRAS</small></div></div>
      <p className="nav-label">Operação</p>
      <nav className="nav-list">{navItems.map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${view === item.id ? "active" : ""}`} onClick={() => setView(item.id)}><Icon size={16} strokeWidth={2.2} />{item.label}</button>; })}</nav>
      <div className="sidebar-spacer" />
      <div className="sidebar-tip"><strong>Rastreabilidade simples</strong>Registre cada pedido antes que ele vire atraso na obra.</div>
      <div className="sidebar-footer"><span>v1.0 · MVP</span><ShieldCheck size={14} /></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="topbar-context"><span>DOMUS /</span><strong>{navItems.find(item => item.id === view)?.label}</strong></div><div className="topbar-actions"><span className="sync-pill"><span className="sync-dot" /> {storageLabel}</span><div className="avatar">DM</div></div></header>
      {view === "dashboard" && <Dashboard metrics={metrics} purchases={store.purchases} works={store.works} onNew={openNewPurchase} onViewPurchases={() => setView("compras")} onViewReports={() => setView("relatorios")} onEdit={openEditPurchase} />}
      {view === "compras" && <PurchasesView store={store} filtered={filteredPurchases} search={search} setSearch={setSearch} statusFilter={statusFilter} setStatusFilter={setStatusFilter} workFilter={workFilter} setWorkFilter={setWorkFilter} supplierFilter={supplierFilter} setSupplierFilter={setSupplierFilter} priorityFilter={priorityFilter} setPriorityFilter={setPriorityFilter} startDate={startDate} setStartDate={setStartDate} endDate={endDate} setEndDate={setEndDate} onNew={openNewPurchase} onEdit={openEditPurchase} onDelete={deletePurchase} onStatus={setEditingStatus} onExport={() => downloadCSV("domus-compras.csv", [["Código", "Obra", "Fornecedor", "Item", "Quantidade", "Unidade", "Prioridade", "Status", "Solicitada em", "Necessária em", "Entrega", "Valor"], ...filteredPurchases.map(p => [p.code, p.obra, p.fornecedor, p.item, p.quantity, p.unit, p.priority, p.status, p.requestDate, p.neededDate, p.deliveryDate, p.value.toFixed(2).replace(".", ",")])])} />}
      {view === "materiais" && <MaterialsView materials={store.materials} works={store.works} onNew={openNewMaterial} onEdit={openEditMaterial} onDelete={deleteMaterial} />}
      {view === "obras" && <EntityView title="Obras" description="Frentes de trabalho que recebem os materiais e equipamentos." icon={<Building2 size={19} />} actionLabel="Nova obra" onAction={openNewWork}><div className="entity-grid">{store.works.map(work => <WorkCard key={work.id} work={work} purchases={store.purchases} onEdit={openEditWork} onDelete={deleteWork} />)}</div></EntityView>}
      {view === "fornecedores" && <EntityView title="Fornecedores" description="Histórico rápido de quem entrega para a DOMUS." icon={<Store size={19} />} actionLabel="Novo fornecedor" onAction={openNewSupplier}><div className="entity-grid">{store.suppliers.map(supplier => <SupplierCard key={supplier.id} supplier={supplier} purchases={store.purchases} onEdit={openEditSupplier} onDelete={deleteSupplier} />)}</div></EntityView>}
      {view === "relatorios" && <ReportsView store={store} onExport={() => downloadCSV("domus-relatorio-compras.csv", [["Código", "Obra", "Fornecedor", "Item", "Status", "Prioridade", "Valor"], ...store.purchases.map(p => [p.code, p.obra, p.fornecedor, p.item, p.status, p.priority, p.value.toFixed(2).replace(".", ",")])])} />}
    </main>
    <nav className="mobile-nav">{navItems.slice(0, 4).map(item => { const Icon = item.icon; return <button key={item.id} className={view === item.id ? "active" : ""} onClick={() => setView(item.id)}><Icon size={17} />{item.label.split(" ")[0]}</button>; })}</nav>
    {modal === "purchase" && <PurchaseModal purchase={editingPurchase} store={store} onClose={() => setModal(null)} onSave={(purchase) => { updateStore({ ...store, purchases: editingPurchase ? store.purchases.map(item => item.id === purchase.id ? purchase : item) : [purchase, ...store.purchases] }); setModal(null); }} />}
    {modal === "work" && <WorkModal work={editingWork} onClose={() => { setModal(null); setEditingWork(null); }} onSave={saveWork} />}
    {modal === "supplier" && <SupplierModal supplier={editingSupplier} onClose={() => { setModal(null); setEditingSupplier(null); }} onSave={saveSupplier} />}
    {modal === "material" && <MaterialModal material={editingMaterial} works={store.works} onClose={() => { setModal(null); setEditingMaterial(null); }} onSave={saveMaterial} />}
    {editingStatus && <StatusModal purchase={editingStatus} onClose={() => setEditingStatus(null)} onSave={(status) => changeStatus(editingStatus, status)} />}
  </div>;
}

function Dashboard({ metrics, purchases, works, onNew, onViewPurchases, onViewReports, onEdit }: { metrics: { open: Purchase[]; approval: Purchase[]; overdue: Purchase[]; upcoming: Purchase[]; purchasedValue: number }; purchases: Purchase[]; works: Work[]; onNew: () => void; onViewPurchases: () => void; onViewReports: () => void; onEdit: (purchase: Purchase) => void }) {
  const statuses = STATUSES.slice(0, 7).map(status => ({ status, count: purchases.filter(p => p.status === status).length }));
  const maxStatus = Math.max(...statuses.map(item => item.count), 1);
  const attentionCount = metrics.overdue.length + metrics.approval.length;
  const activeWorks = works.filter(work => work.status !== "Concluída").length;
  const nextTwoDays = metrics.upcoming.filter(p => Math.ceil((new Date(`${p.deliveryDate}T12:00:00`).getTime() - new Date().setHours(12, 0, 0, 0)) / 86400000) <= 2).length;
  return <div className="page"><div className="page-heading"><div><p className="eyebrow">{dateLong()}</p><h1>Bom dia, DOMUS.</h1><p className="page-intro">Veja o que precisa de atenção hoje no fluxo de compras.</p></div><button className="primary-btn" onClick={onNew}><Plus size={16} /> Nova solicitação</button></div>
    {metrics.overdue.length > 0 && <div className="alert-strip"><div className="alert-mark"><AlertTriangle size={17} /></div><div><strong>{metrics.overdue.length} {metrics.overdue.length === 1 ? "compra está" : "compras estão"} atrasada{metrics.overdue.length === 1 ? "" : "s"}.</strong><span>Confira os prazos e atualize o status para manter a obra no ritmo.</span></div><button className="soft-btn" style={{ marginLeft: "auto" }} onClick={onViewPurchases}>Ver atrasos <ChevronRight size={14} /></button></div>}
    <div className="today-strip"><div className="today-lead"><span className="today-icon"><ShieldCheck size={17} /></span><div><strong>Visão de hoje</strong><span>{attentionCount ? `${attentionCount} ações pedem atenção da equipe.` : "Nenhuma pendência crítica no momento."}</span></div></div><div className="today-stats"><span><strong>{activeWorks}</strong> obras ativas</span><span><strong>{nextTwoDays}</strong> entregas em 48h</span><span><strong>{metrics.open.length}</strong> compras em aberto</span></div></div>
    <div className="kpi-grid">
      <Kpi label="Compras em aberto" value={metrics.open.length} meta="pedidos não concluídos" icon={<ClipboardList size={16} />} color="#3d6be0" bg="#e9efff" />
      <Kpi label="Aguardando aprovação" value={metrics.approval.length} meta="precisam de decisão" icon={<ShieldCheck size={16} />} color="#b27b1e" bg="#fff1d2" />
      <Kpi label="Em atraso" value={metrics.overdue.length} meta="após a entrega prevista" icon={<AlertTriangle size={16} />} color="#c65550" bg="#fdebea" />
      <Kpi label="Entregas previstas" value={metrics.upcoming.length} meta="pedidos com data futura" icon={<CalendarDays size={16} />} color="#4b62ad" bg="#e9eaff" />
      <Kpi label="Valor em compras" value={money(metrics.purchasedValue)} meta="pedidos ativos e recebidos" icon={<CircleDollarSign size={16} />} color="#398158" bg="#e6f5e8" />
    </div>
    <div className="content-grid"><div><section className="card" style={{ marginBottom: 17 }}><div className="card-header"><div><h2 className="card-title">Compras recentes</h2><p className="card-subtitle">Últimas movimentações registradas na operação</p></div><button className="soft-btn" onClick={onViewPurchases}>Ver todas <ChevronRight size={14} /></button></div><div className="purchase-list">{purchases.slice(0, 5).map(p => <PurchaseRow key={p.id} purchase={p} onEdit={onEdit} />)}</div></section><section className="card"><div className="card-header"><div><h2 className="card-title">Fluxo por etapa</h2><p className="card-subtitle">Onde as solicitações estão paradas hoje</p></div><BarChart3 size={18} color="#96a1b3" /></div><div className="card-body"><div className="mini-bars">{statuses.map(item => <div className="mini-row" key={item.status}><span className="mini-label">{item.status}</span><div className="mini-track"><div className="mini-fill" style={{ width: `${Math.max(5, (item.count / maxStatus) * 100)}%` }} /></div><span className="mini-count">{item.count}</span></div>)}</div></div></section></div><div><section className="card"><div className="card-header"><div><h2 className="card-title">Prioridades de hoje</h2><p className="card-subtitle">O que merece decisão primeiro</p></div><AlertTriangle size={18} color="#c65550" /></div><div className="card-body priority-panel">{metrics.approval.slice(0, 2).map(p => <button className="priority-item" key={p.id} onClick={onViewPurchases}><span className="priority-mark approval"><ShieldCheck size={14} /></span><span><strong>{p.item}</strong><small>{p.obra} · aguardando aprovação</small></span><ChevronRight size={15} /></button>)}{metrics.overdue.slice(0, 2).map(p => <button className="priority-item" key={`overdue-${p.id}`} onClick={onViewPurchases}><span className="priority-mark overdue"><AlertTriangle size={14} /></span><span><strong>{p.item}</strong><small>{p.obra} · entrega atrasada</small></span><ChevronRight size={15} /></button>)}{!metrics.approval.length && !metrics.overdue.length && <div className="empty-priority"><CheckCircle2 size={18} /><span>Tudo em dia por aqui.</span></div>}</div></section><section className="card"><div className="card-header"><div><h2 className="card-title">Próximas entregas</h2><p className="card-subtitle">Acompanhe o que chega na obra</p></div><Truck size={18} color="#96a1b3" /></div><div className="card-body" style={{ paddingTop: 8 }}>{metrics.upcoming.slice(0, 5).map(p => <div key={p.id} style={{ display: "flex", gap: 11, alignItems: "center", padding: "11px 0", borderBottom: "1px solid #eff1f5" }}><div style={{ width: 31, height: 31, display: "grid", placeItems: "center", background: "#edf2ff", color: "#4b70cf", borderRadius: 8 }}><PackageCheck size={15} /></div><div style={{ minWidth: 0, flex: 1 }}><strong style={{ display: "block", color: "#39465e", fontSize: 11, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.item}</strong><span style={{ display: "block", color: "#8993a5", fontSize: 10, marginTop: 3 }}>{p.obra}</span></div><span style={{ color: isOverdue(p) ? "#c65550" : "#68748a", fontSize: 10, fontWeight: 800 }}>{dateBR(p.deliveryDate)}</span></div>)}</div></section><section className="card quick-actions"><div className="card-header"><div><h2 className="card-title">Atalhos</h2><p className="card-subtitle">Ações frequentes da operação</p></div></div><div className="quick-action-grid"><button onClick={onNew}><Plus size={15} /> Nova compra</button><button onClick={onViewPurchases}><ClipboardList size={15} /> Ver compras</button><button onClick={onViewReports}><BarChart3 size={15} /> Relatórios</button></div></section></div></div>
    <SpendingAnalysis purchases={purchases} works={works} />
  </div>;
}

function SpendingAnalysis({ purchases, works }: { purchases: Purchase[]; works: Work[] }) {
  const colors = ["#4e78e3", "#6c8ee8", "#8ea8ef", "#b4c4f3", "#d2ddfa"];
  const byWork = works.map(work => ({ name: work.name, shortName: work.name.split(" ").slice(0, 2).join(" "), value: purchases.filter(p => p.obra === work.name && p.status !== "Cancelada").reduce((sum, p) => sum + p.value, 0) })).filter(item => item.value > 0);
  const byStatus = STATUSES.map(status => ({ name: status, value: purchases.filter(p => p.status === status).reduce((sum, p) => sum + p.value, 0) })).filter(item => item.value > 0);
  const total = byStatus.reduce((sum, item) => sum + item.value, 0);
  return <section className="card spending-card"><div className="card-header"><div><h2 className="card-title">Análise de gastos</h2><p className="card-subtitle">Como o orçamento está distribuído nas compras cadastradas</p></div><span className="spending-total">{money(total)}</span></div><div className="spending-grid"><div className="chart-panel"><div className="chart-heading"><strong>Investimento por obra</strong><span>valor comprometido</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height={220}><RechartsBarChart data={byWork} margin={{ top: 8, right: 8, left: 0, bottom: 4 }}><CartesianGrid stroke="#edf0f5" vertical={false} /><XAxis dataKey="shortName" tick={{ fill: "#7f899b", fontSize: 10 }} axisLine={false} tickLine={false} /><YAxis tick={{ fill: "#9aa3b3", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={value => `R$ ${Math.round(value / 1000)}k`} width={44} /><Tooltip cursor={{ fill: "#f7f9fe" }} formatter={(value: number) => money(value)} labelFormatter={(_label, payload) => payload?.[0]?.payload?.name ?? ""} /><Bar dataKey="value" fill="#4e78e3" radius={[5, 5, 0, 0]} barSize={35} /></RechartsBarChart></ResponsiveContainer></div></div><div className="chart-panel status-chart-panel"><div className="chart-heading"><strong>Distribuição por status</strong><span>valor dos pedidos</span></div><div className="donut-layout"><ResponsiveContainer width="52%" height={190}><PieChart><Pie data={byStatus} dataKey="value" nameKey="name" innerRadius={49} outerRadius={72} paddingAngle={3} stroke="none">{byStatus.map((_item, index) => <Cell key={`status-${index}`} fill={colors[index % colors.length]} />)}</Pie><Tooltip formatter={(value: number) => money(value)} /></PieChart></ResponsiveContainer><div className="chart-legend">{byStatus.slice(0, 5).map((item, index) => <div className="legend-row" key={item.name}><span className="legend-dot" style={{ background: colors[index % colors.length] }} /><span>{item.name}</span><strong>{Math.round((item.value / total) * 100)}%</strong></div>)}</div></div></div></div></section>;
}

function Kpi({ label, value, meta, icon, color, bg }: { label: string; value: number | string; meta: string; icon: React.ReactNode; color: string; bg: string }) { return <div className="kpi-card" style={{ "--kpi-color": color, "--kpi-bg": bg } as React.CSSProperties}><div className="kpi-top"><span className="kpi-label">{label}</span><span className="kpi-icon">{icon}</span></div><strong className="kpi-value">{value}</strong><span className="kpi-meta">{meta}</span></div>; }
function PurchaseRow({ purchase, onEdit }: { purchase: Purchase; onEdit: (purchase: Purchase) => void }) { return <div className="purchase-row"><div className="purchase-main"><span className="purchase-code">{purchase.code}</span><div className="purchase-name">{purchase.item}</div><div className="purchase-sub">{purchase.obra} · {purchase.fornecedor}</div></div><div><div className="row-label">Status</div><span className={`status-badge ${statusClass(purchase.status)}`}>{purchase.status}</span></div><div><div className="row-label">Entrega</div><span className="row-value">{dateBR(purchase.deliveryDate)}</span></div><div><div className="row-label">Valor</div><span className="row-value">{money(purchase.value)}</span></div><button className="icon-btn" onClick={() => onEdit(purchase)} aria-label={`Editar ${purchase.code}`}><Pencil size={14} /></button></div>; }

function PurchasesView({ store, filtered, search, setSearch, statusFilter, setStatusFilter, workFilter, setWorkFilter, supplierFilter, setSupplierFilter, priorityFilter, setPriorityFilter, startDate, setStartDate, endDate, setEndDate, onNew, onEdit, onDelete, onStatus, onExport }: { store: Store; filtered: Purchase[]; search: string; setSearch: (value: string) => void; statusFilter: string; setStatusFilter: (value: string) => void; workFilter: string; setWorkFilter: (value: string) => void; supplierFilter: string; setSupplierFilter: (value: string) => void; priorityFilter: string; setPriorityFilter: (value: string) => void; startDate: string; setStartDate: (value: string) => void; endDate: string; setEndDate: (value: string) => void; onNew: () => void; onEdit: (purchase: Purchase) => void; onDelete: (purchase: Purchase) => void; onStatus: (purchase: Purchase) => void; onExport: () => void }) {
  return <div className="page"><div className="view-toolbar"><div className="view-title"><p className="eyebrow">Controle central</p><h2>Compras e solicitações</h2><p>Registre, acompanhe e atualize cada pedido da DOMUS.</p></div><div className="toolbar-actions"><button className="soft-btn" onClick={onExport}><Download size={14} /> Exportar CSV</button><button className="primary-btn" onClick={onNew}><Plus size={15} /> Nova solicitação</button></div></div><section className="card"><div className="filters"><div className="search-box"><Search size={15} /><input className="input" placeholder="Buscar por item, código, obra..." value={search} onChange={event => setSearch(event.target.value)} /></div><select className="select" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option>Todos</option>{STATUSES.map(status => <option key={status}>{status}</option>)}</select><select className="select" value={workFilter} onChange={event => setWorkFilter(event.target.value)}><option>Todas</option>{store.works.map(work => <option key={work.id}>{work.name}</option>)}</select><select className="select" value={supplierFilter} onChange={event => setSupplierFilter(event.target.value)}><option>Todos</option>{store.suppliers.map(supplier => <option key={supplier.id}>{supplier.name}</option>)}</select><select className="select" value={priorityFilter} onChange={event => setPriorityFilter(event.target.value)}><option>Todas</option>{PRIORITIES.map(priority => <option key={priority}>{priority}</option>)}</select><input aria-label="Data inicial" className="input filter-date" type="date" value={startDate} onChange={event => setStartDate(event.target.value)} /><input aria-label="Data final" className="input filter-date" type="date" value={endDate} onChange={event => setEndDate(event.target.value)} /></div><div className="table-wrap"><table className="table"><thead><tr><th>Compra</th><th>Obra</th><th>Status</th><th>Prioridade</th><th>Entrega</th><th>Valor</th><th>Ações</th></tr></thead><tbody>{filtered.length ? filtered.map(p => <tr key={p.id}><td><strong>{p.code}</strong><div style={{ marginTop: 4 }}>{p.item}</div><span style={{ display: "block", color: "#929bab", fontSize: 10, marginTop: 3 }}>{p.quantity} {p.unit} · {p.fornecedor}</span></td><td>{p.obra}</td><td><button className={`status-badge ${statusClass(p.status)}`} onClick={() => onStatus(p)}>{p.status}</button></td><td><span className={`priority-badge ${priorityClass(p.priority)}`}>{p.priority}</span></td><td style={{ color: isOverdue(p) ? "#c65550" : undefined, fontWeight: isOverdue(p) ? 800 : undefined }}>{dateBR(p.deliveryDate)}{isOverdue(p) && <span style={{ display: "block", fontSize: 9, marginTop: 3 }}>Atrasada</span>}</td><td><strong>{money(p.value)}</strong></td><td><div className="row-actions"><button className="icon-btn" onClick={() => onEdit(p)} aria-label={`Editar ${p.code}`}><Pencil size={14} /></button><button className="icon-btn danger" onClick={() => onDelete(p)} aria-label={`Excluir ${p.code}`}><Trash2 size={14} /></button></div></td></tr>) : <tr><td colSpan={7}><div className="empty-state"><Search size={23} /><div>Nenhuma compra encontrada com esses filtros.</div></div></td></tr>}</tbody></table></div></section></div>;
}

function EntityView({ title, description, icon, actionLabel, onAction, children }: { title: string; description: string; icon: React.ReactNode; actionLabel: string; onAction: () => void; children: React.ReactNode }) { return <div className="page"><div className="view-toolbar"><div className="view-title"><p className="eyebrow">Cadastros da operação</p><h2 style={{ display: "flex", alignItems: "center", gap: 8 }}>{icon}{title}</h2><p>{description}</p></div><button className="primary-btn" onClick={onAction}><Plus size={15} /> {actionLabel}</button></div>{children}</div>; }
function WorkCard({ work, purchases, onEdit, onDelete }: { work: Work; purchases: Purchase[]; onEdit: (work: Work) => void; onDelete: (work: Work) => void }) { const count = purchases.filter(p => p.obra === work.name && p.status !== "Cancelada").length; const total = purchases.filter(p => p.obra === work.name).reduce((sum, p) => sum + p.value, 0); return <div className="card entity-card"><div className="entity-top"><div><div className="entity-title">{work.name}</div><span className="status-badge status-aprovada" style={{ marginTop: 8 }}>{work.status}</span></div><Building2 size={19} color="#6381ce" /></div><div className="entity-detail">{work.address}<br />Responsável: {work.responsible}</div><div className="entity-footer"><span>{count} compras registradas</span><strong style={{ color: "#34415b" }}>{money(total)}</strong></div><div className="entity-actions"><button className="entity-action" onClick={() => onEdit(work)}><Pencil size={13} /> Editar</button><button className="entity-action danger" onClick={() => onDelete(work)}><Trash2 size={13} /> Excluir</button></div></div>; }
function SupplierCard({ supplier, purchases, onEdit, onDelete }: { supplier: Supplier; purchases: Purchase[]; onEdit: (supplier: Supplier) => void; onDelete: (supplier: Supplier) => void }) { const count = purchases.filter(p => p.fornecedor === supplier.name).length; return <div className="card entity-card"><div className="entity-top"><div><div className="entity-title">{supplier.name}</div><div className="entity-detail" style={{ marginTop: 5 }}>{supplier.category}</div></div><Store size={19} color="#6381ce" /></div><div className="entity-detail">{supplier.city}<br />{supplier.contact}</div><div className="entity-footer"><span>{count} pedidos · {supplier.deliveries} entregas</span><span className="rating">★ {supplier.rating.toFixed(1)}</span></div><div className="entity-actions"><button className="entity-action" onClick={() => onEdit(supplier)}><Pencil size={13} /> Editar</button><button className="entity-action danger" onClick={() => onDelete(supplier)}><Trash2 size={13} /> Excluir</button></div></div>; }

function MaterialsView({ materials, works, onNew, onEdit, onDelete }: { materials: Material[]; works: Work[]; onNew: () => void; onEdit: (material: Material) => void; onDelete: (material: Material) => void }) {
  const [query, setQuery] = useState("");
  const [workFilter, setWorkFilter] = useState("Todas");
  const [statusFilter, setStatusFilter] = useState("Todos");
  const workNames = Array.from(new Set([...works.map(work => work.name), ...materials.map(material => material.obra)]));
  const filtered = materials.filter(material => { const text = query.toLowerCase(); return (!text || `${material.item} ${material.obra}`.toLowerCase().includes(text)) && (workFilter === "Todas" || material.obra === workFilter) && (statusFilter === "Todos" || material.status === statusFilter); });
  const missing = materials.filter(material => material.status === "Faltando").length;
  const received = materials.filter(material => material.status === "Recebido").length;
  return <div className="page"><div className="view-toolbar"><div className="view-title"><p className="eyebrow">Planejamento das obras</p><h2>Materiais por obra</h2><p>Veja o que cada obra precisa e encontre rapidamente os materiais faltantes.</p></div><button className="primary-btn" onClick={onNew}><Plus size={15} /> Adicionar material</button></div><div className="material-summary"><div><strong>{materials.length}</strong><span>materiais planejados</span></div><div className="missing"><strong>{missing}</strong><span>faltando</span></div><div className="received"><strong>{received}</strong><span>recebidos</span></div></div><section className="card"><div className="filters material-filters"><div className="search-box"><Search size={15} /><input className="input" placeholder="Buscar material ou obra..." value={query} onChange={event => setQuery(event.target.value)} /></div><select className="select" value={workFilter} onChange={event => setWorkFilter(event.target.value)}><option>Todas</option>{workNames.map(name => <option key={name}>{name}</option>)}</select><select className="select" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option>Todos</option>{MATERIAL_STATUSES.map(status => <option key={status}>{status}</option>)}</select></div><div className="table-wrap"><table className="table materials-table"><thead><tr><th>Material</th><th>Obra</th><th>Quantidade</th><th>Necessário até</th><th>Situação</th><th>Ações</th></tr></thead><tbody>{filtered.length ? filtered.map(material => <tr key={material.id}><td><strong>{material.item}</strong><span className="material-note">{material.note || "Sem observações"}</span></td><td>{material.obra}</td><td>{material.quantity} {material.unit}</td><td>{dateBR(material.neededDate)}</td><td><span className={`material-status ${materialStatusClass(material.status)}`}>{material.status}</span></td><td><div className="row-actions"><button className="icon-btn" onClick={() => onEdit(material)} aria-label={`Editar ${material.item}`}><Pencil size={14} /></button><button className="icon-btn danger" onClick={() => onDelete(material)} aria-label={`Excluir ${material.item}`}><Trash2 size={14} /></button></div></td></tr>) : <tr><td colSpan={6}><div className="empty-state"><Search size={23} /><div>Nenhum material encontrado com esses filtros.</div></div></td></tr>}</tbody></table></div></section></div>;
}

function ReportsView({ store, onExport }: { store: Store; onExport: () => void }) {
  const total = store.purchases.filter(p => p.status !== "Cancelada").reduce((sum, p) => sum + p.value, 0);
  const received = store.purchases.filter(p => p.status === "Recebida").length;
  const overdue = store.purchases.filter(isOverdue).length;
  const byWork = store.works.map(work => ({ name: work.name, count: store.purchases.filter(p => p.obra === work.name).length, value: store.purchases.filter(p => p.obra === work.name).reduce((sum, p) => sum + p.value, 0) }));
  const byStatus = STATUSES.map(status => ({ name: status, count: store.purchases.filter(p => p.status === status).length, value: store.purchases.filter(p => p.status === status).reduce((sum, p) => sum + p.value, 0) })).filter(item => item.count > 0);
  const bySupplier = store.suppliers.map(supplier => ({ name: supplier.name, count: store.purchases.filter(p => p.fornecedor === supplier.name).length, value: store.purchases.filter(p => p.fornecedor === supplier.name).reduce((sum, p) => sum + p.value, 0) })).filter(item => item.count > 0).sort((a, b) => b.value - a.value);
  return <div className="page"><div className="view-toolbar"><div className="view-title"><p className="eyebrow">Leitura gerencial</p><h2>Relatório de compras</h2><p>Referência: {dateLong()} · todos os registros cadastrados no navegador.</p></div><button className="soft-btn" onClick={onExport}><Download size={14} /> Exportar relatório CSV</button></div><div className="report-grid"><section className="card"><div className="card-header"><div><h2 className="card-title">Resumo do período</h2><p className="card-subtitle">Indicadores consolidados</p></div><FileText size={18} color="#96a1b3" /></div><div className="card-body"><div className="report-stat"><span>Valor total em compras</span><strong>{money(total)}</strong></div><div className="report-stat"><span>Solicitações registradas</span><strong>{store.purchases.length}</strong></div><div className="report-stat"><span>Materiais recebidos</span><strong>{received}</strong></div><div className="report-stat"><span>Pedidos em atraso</span><strong style={{ color: overdue ? "#c65550" : undefined }}>{overdue}</strong></div></div></section><section className="card"><div className="card-header"><div><h2 className="card-title">Investimento por obra</h2><p className="card-subtitle">Valor e volume de solicitações</p></div><Building2 size={18} color="#96a1b3" /></div><div className="card-body">{byWork.map(item => <div className="report-stat" key={item.name}><div><span style={{ display: "block" }}>{item.name}</span><small style={{ color: "#9aa3b3", fontSize: 10 }}>{item.count} pedidos</small></div><strong>{money(item.value)}</strong></div>)}</div></section><section className="card"><div className="card-header"><div><h2 className="card-title">Volume por status</h2><p className="card-subtitle">Onde estão as solicitações</p></div><ClipboardList size={18} color="#96a1b3" /></div><div className="card-body">{byStatus.map(item => <div className="report-stat" key={item.name}><div><span style={{ display: "block" }}>{item.name}</span><small style={{ color: "#9aa3b3", fontSize: 10 }}>{money(item.value)}</small></div><strong>{item.count}</strong></div>)}</div></section><section className="card"><div className="card-header"><div><h2 className="card-title">Investimento por fornecedor</h2><p className="card-subtitle">Histórico dos pedidos cadastrados</p></div><Store size={18} color="#96a1b3" /></div><div className="card-body">{bySupplier.map(item => <div className="report-stat" key={item.name}><div><span style={{ display: "block" }}>{item.name}</span><small style={{ color: "#9aa3b3", fontSize: 10 }}>{item.count} pedidos</small></div><strong>{money(item.value)}</strong></div>)}</div></section></div></div>;
}

function ModalShell({ title, subtitle, children, onClose, footer }: { title: string; subtitle: string; children: React.ReactNode; onClose: () => void; footer: React.ReactNode }) { return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}><div className="modal"><div className="modal-header"><div><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-btn" onClick={onClose} aria-label="Fechar"><X size={17} /></button></div>{children}<div className="modal-footer">{footer}</div></div></div>; }

function PurchaseModal({ purchase, store, onClose, onSave }: { purchase: Purchase | null; store: Store; onClose: () => void; onSave: (purchase: Purchase) => void }) { const [form, setForm] = useState<Purchase>(purchase ?? { id: Date.now(), code: `CP-2026-${String(store.purchases.length + 42).padStart(3, "0")}`, obra: store.works[0]?.name ?? "", fornecedor: store.suppliers[0]?.name ?? "", item: "", quantity: 1, unit: "unidades", priority: "Média", status: "Solicitada", requestDate: dateInput(new Date()), neededDate: dateInput(new Date(Date.now() + 7 * 86400000)), deliveryDate: dateInput(new Date(Date.now() + 10 * 86400000)), value: 0, note: "" }); const set = (key: keyof Purchase, value: string | number) => setForm(current => ({ ...current, [key]: value })); const submit = (event: FormEvent) => { event.preventDefault(); if (!form.item.trim() || !form.obra) return; onSave({ ...form, item: form.item.trim(), quantity: Number(form.quantity), value: Number(form.value) }); }; return <ModalShell title={purchase ? "Editar compra" : "Nova solicitação"} subtitle="Preencha os dados para manter o pedido rastreável." onClose={onClose} footer={<><button className="soft-btn" onClick={onClose}>Cancelar</button><button className="primary-btn" onClick={submit}>{purchase ? "Salvar alterações" : "Registrar solicitação"}</button></>}><form className="modal-body" onSubmit={submit}><div className="form-grid"><div className="form-field"><label className="form-label">Item / material *</label><input className="input" autoFocus value={form.item} onChange={e => set("item", e.target.value)} placeholder="Ex.: Cimento CP II 50kg" /></div><div className="form-field"><label className="form-label">Código</label><input className="input" value={form.code} onChange={e => set("code", e.target.value)} /></div><div className="form-field"><label className="form-label">Obra *</label><select className="select" value={form.obra} onChange={e => set("obra", e.target.value)}>{store.works.map(work => <option key={work.id}>{work.name}</option>)}</select></div><div className="form-field"><label className="form-label">Fornecedor</label><select className="select" value={form.fornecedor} onChange={e => set("fornecedor", e.target.value)}>{store.suppliers.map(supplier => <option key={supplier.id}>{supplier.name}</option>)}</select></div><div className="form-field"><label className="form-label">Quantidade</label><input className="input" type="number" min="0" value={form.quantity} onChange={e => set("quantity", e.target.value)} /></div><div className="form-field"><label className="form-label">Unidade</label><input className="input" value={form.unit} onChange={e => set("unit", e.target.value)} placeholder="unidades, sacos, m³..." /></div><div className="form-field"><label className="form-label">Prioridade</label><select className="select" value={form.priority} onChange={e => set("priority", e.target.value as Priority)}>{PRIORITIES.map(priority => <option key={priority}>{priority}</option>)}</select></div><div className="form-field"><label className="form-label">Status</label><select className="select" value={form.status} onChange={e => set("status", e.target.value as Status)}>{STATUSES.map(status => <option key={status}>{status}</option>)}</select></div><div className="form-field"><label className="form-label">Data necessária</label><input className="input" type="date" value={form.neededDate} onChange={e => set("neededDate", e.target.value)} /></div><div className="form-field"><label className="form-label">Entrega prevista</label><input className="input" type="date" value={form.deliveryDate} onChange={e => set("deliveryDate", e.target.value)} /></div><div className="form-field"><label className="form-label">Valor total (R$)</label><input className="input" type="number" min="0" step="0.01" value={form.value} onChange={e => set("value", e.target.value)} /></div><div className="form-field"><label className="form-label">Data da solicitação</label><input className="input" type="date" value={form.requestDate} onChange={e => set("requestDate", e.target.value)} /></div><div className="form-field full"><label className="form-label">Observações</label><textarea className="textarea" value={form.note} onChange={e => set("note", e.target.value)} placeholder="Inclua informação útil para aprovação, cotação ou entrega." /></div></div></form></ModalShell>; }

function WorkModal({ work, onClose, onSave }: { work: Work | null; onClose: () => void; onSave: (work: Work) => void }) { const [form, setForm] = useState({ id: work?.id ?? Date.now(), name: work?.name ?? "", address: work?.address ?? "", responsible: work?.responsible ?? "", status: work?.status ?? "Planejamento" as Work["status"] }); return <ModalShell title={work ? "Editar obra" : "Nova obra"} subtitle="Cadastre a frente que receberá os materiais." onClose={onClose} footer={<><button className="soft-btn" onClick={onClose}>Cancelar</button><button className="primary-btn" onClick={() => form.name.trim() && onSave({ ...form, name: form.name.trim() })}>{work ? "Salvar alterações" : "Adicionar obra"}</button></>}><div className="modal-body"><div className="form-grid"><div className="form-field full"><label className="form-label">Nome da obra *</label><input className="input" autoFocus value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Chalés Pedra Branca" /></div><div className="form-field"><label className="form-label">Endereço</label><input className="input" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} placeholder="Cidade · UF" /></div><div className="form-field"><label className="form-label">Responsável</label><input className="input" value={form.responsible} onChange={e => setForm({ ...form, responsible: e.target.value })} /></div><div className="form-field"><label className="form-label">Status</label><select className="select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as Work["status"] })}><option>Planejamento</option><option>Em andamento</option><option>Concluída</option></select></div></div></div></ModalShell>; }
function SupplierModal({ supplier, onClose, onSave }: { supplier: Supplier | null; onClose: () => void; onSave: (supplier: Supplier) => void }) { const [form, setForm] = useState({ id: supplier?.id ?? Date.now(), name: supplier?.name ?? "", contact: supplier?.contact ?? "", city: supplier?.city ?? "", category: supplier?.category ?? "", rating: supplier?.rating ?? 5, deliveries: supplier?.deliveries ?? 0 }); return <ModalShell title={supplier ? "Editar fornecedor" : "Novo fornecedor"} subtitle="Mantenha uma referência rápida para as próximas cotações." onClose={onClose} footer={<><button className="soft-btn" onClick={onClose}>Cancelar</button><button className="primary-btn" onClick={() => form.name.trim() && onSave({ ...form, name: form.name.trim() })}>{supplier ? "Salvar alterações" : "Adicionar fornecedor"}</button></>}><div className="modal-body"><div className="form-grid"><div className="form-field full"><label className="form-label">Nome do fornecedor *</label><input className="input" autoFocus value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex.: Constrular Materiais" /></div><div className="form-field"><label className="form-label">Contato</label><input className="input" value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} placeholder="Telefone ou e-mail" /></div><div className="form-field"><label className="form-label">Cidade</label><input className="input" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} /></div><div className="form-field"><label className="form-label">Categoria</label><input className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Materiais, equipamentos..." /></div><div className="form-field"><label className="form-label">Avaliação inicial</label><select className="select" value={form.rating} onChange={e => setForm({ ...form, rating: Number(e.target.value) })}>{[5, 4.5, 4, 3.5, 3].map(rating => <option key={rating} value={rating}>{rating.toFixed(1)} / 5</option>)}</select></div></div></div></ModalShell>; }
function MaterialModal({ material, works, onClose, onSave }: { material: Material | null; works: Work[]; onClose: () => void; onSave: (material: Material) => void }) { const [form, setForm] = useState<Material>(material ?? { id: Date.now(), obra: works[0]?.name ?? "", item: "", quantity: 1, unit: "unidades", status: "Faltando", neededDate: dateInput(new Date(Date.now() + 7 * 86400000)), note: "" }); const set = (key: keyof Material, value: string | number) => setForm(current => ({ ...current, [key]: value })); return <ModalShell title={material ? "Editar material" : "Adicionar material"} subtitle="Registre o que a obra precisa para acompanhar a situação." onClose={onClose} footer={<><button className="soft-btn" onClick={onClose}>Cancelar</button><button className="primary-btn" onClick={() => form.item.trim() && form.obra && onSave({ ...form, item: form.item.trim(), quantity: Number(form.quantity) })}>{material ? "Salvar alterações" : "Adicionar material"}</button></>}><div className="modal-body"><div className="form-grid"><div className="form-field full"><label className="form-label">Material *</label><input className="input" autoFocus value={form.item} onChange={e => set("item", e.target.value)} placeholder="Ex.: Vergalhão CA-50 10mm" /></div><div className="form-field"><label className="form-label">Obra *</label><select className="select" value={form.obra} onChange={e => set("obra", e.target.value)}>{works.map(work => <option key={work.id}>{work.name}</option>)}</select></div><div className="form-field"><label className="form-label">Quantidade</label><input className="input" type="number" min="0" value={form.quantity} onChange={e => set("quantity", e.target.value)} /></div><div className="form-field"><label className="form-label">Unidade</label><input className="input" value={form.unit} onChange={e => set("unit", e.target.value)} placeholder="barras, sacos, m³..." /></div><div className="form-field"><label className="form-label">Situação</label><select className="select" value={form.status} onChange={e => set("status", e.target.value as MaterialStatus)}>{MATERIAL_STATUSES.map(status => <option key={status}>{status}</option>)}</select></div><div className="form-field"><label className="form-label">Necessário até</label><input className="input" type="date" value={form.neededDate} onChange={e => set("neededDate", e.target.value)} /></div><div className="form-field full"><label className="form-label">Observações</label><textarea className="textarea" value={form.note} onChange={e => set("note", e.target.value)} placeholder="Ex.: material para fundação, bloco 04..." /></div></div></div></ModalShell>; }
function StatusModal({ purchase, onClose, onSave }: { purchase: Purchase; onClose: () => void; onSave: (status: Status) => void }) { const [status, setStatus] = useState(purchase.status); return <ModalShell title="Atualizar etapa" subtitle={`${purchase.code} · ${purchase.item}`} onClose={onClose} footer={<><button className="soft-btn" onClick={onClose}>Cancelar</button><button className="primary-btn" onClick={() => onSave(status)}>Atualizar status</button></>}><div className="modal-body"><div className="form-field"><label className="form-label">Nova etapa</label><select className="select" autoFocus value={status} onChange={e => setStatus(e.target.value as Status)}>{STATUSES.map(item => <option key={item}>{item}</option>)}</select></div><div style={{ marginTop: 16, padding: 13, background: "#f5f7fb", borderRadius: 9, color: "#69758b", fontSize: 11, lineHeight: 1.55 }}>Ao marcar como <strong style={{ color: "#32724e" }}>Recebida</strong>, a data de recebimento será registrada automaticamente.</div></div></ModalShell>; }
