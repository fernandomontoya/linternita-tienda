import { createClient } from "@/lib/supabase/server";
import { TrendingUp, ShoppingBag, Package, Users, AlertCircle } from "lucide-react";

const fmt = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: 0 }).format(n);

const STATUS_LABELS: Record<string, string> = {
  pendiente:  "Pedido recibido",
  pagado:     "Pagado",
  en_proceso: "En proceso",
  listo:      "Listo",
  enviado:    "Enviado",
  entregado:  "Entregado",
  cancelado:  "Cancelado",
};

const STATUS_COLOR: Record<string, string> = {
  pendiente:  "bg-yellow-400",
  pagado:     "bg-blue-400",
  en_proceso: "bg-purple-400",
  listo:      "bg-teal-400",
  enviado:    "bg-indigo-400",
  entregado:  "bg-green-500",
  cancelado:  "bg-red-400",
};

export default async function ReportesPage() {
  const supabase = await createClient();

  const [{ data: orders }, { data: payments }] = await Promise.all([
    supabase.from("orders").select("id, total, status, created_at, customer_name, items"),
    supabase.from("payments").select("order_id, amount"),
  ]);

  const allOrders = orders ?? [];
  const allPayments = payments ?? [];

  // ── Totales generales ──────────────────────────────────────────
  const totalVentas = allOrders.reduce((s, o) => s + Number(o.total), 0);
  const totalCobrado = allPayments.reduce((s, p) => s + Number(p.amount), 0);
  const totalPorCobrar = Math.max(0, totalVentas - totalCobrado);
  const totalPedidos = allOrders.length;

  // ── Pedidos por estado ─────────────────────────────────────────
  const byStatus: Record<string, { count: number; total: number }> = {};
  for (const o of allOrders) {
    if (!byStatus[o.status]) byStatus[o.status] = { count: 0, total: 0 };
    byStatus[o.status].count++;
    byStatus[o.status].total += Number(o.total);
  }
  const statusRows = Object.entries(byStatus).sort((a, b) => b[1].count - a[1].count);

  // ── Productos más vendidos ─────────────────────────────────────
  const productMap: Record<string, { qty: number; revenue: number }> = {};
  for (const o of allOrders) {
    if (o.status === "cancelado") continue;
    const items = o.items as { name: string; quantity: number; subtotal: number }[];
    for (const item of items ?? []) {
      if (!productMap[item.name]) productMap[item.name] = { qty: 0, revenue: 0 };
      productMap[item.name].qty += item.quantity;
      productMap[item.name].revenue += Number(item.subtotal);
    }
  }
  const topProducts = Object.entries(productMap)
    .sort((a, b) => b[1].revenue - a[1].revenue)
    .slice(0, 10);
  const maxRevenue = topProducts[0]?.[1].revenue ?? 1;

  // ── Ventas por mes ─────────────────────────────────────────────
  const byMonth: Record<string, { count: number; total: number }> = {};
  for (const o of allOrders) {
    if (o.status === "cancelado") continue;
    const key = o.created_at.slice(0, 7); // YYYY-MM
    if (!byMonth[key]) byMonth[key] = { count: 0, total: 0 };
    byMonth[key].count++;
    byMonth[key].total += Number(o.total);
  }
  const monthRows = Object.entries(byMonth).sort((a, b) => a[0].localeCompare(b[0]));
  const maxMonthTotal = Math.max(...monthRows.map((m) => m[1].total), 1);

  const monthLabel = (key: string) => {
    const [y, m] = key.split("-");
    return new Date(Number(y), Number(m) - 1).toLocaleDateString("es-MX", { month: "short", year: "2-digit" });
  };

  // ── Clientes top ───────────────────────────────────────────────
  const clientMap: Record<string, { count: number; total: number }> = {};
  for (const o of allOrders) {
    if (o.status === "cancelado") continue;
    const name = o.customer_name;
    if (!clientMap[name]) clientMap[name] = { count: 0, total: 0 };
    clientMap[name].count++;
    clientMap[name].total += Number(o.total);
  }
  const topClients = Object.entries(clientMap)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 8);

  // ── Ticket promedio ────────────────────────────────────────────
  const activeOrders = allOrders.filter((o) => o.status !== "cancelado");
  const ticketPromedio = activeOrders.length > 0 ? totalVentas / activeOrders.length : 0;

  return (
    <div className="space-y-8">

      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-gray-900">Reportes</h1>
        <p className="text-sm text-gray-400 mt-0.5">Resumen de ventas y pedidos</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total pedidos", value: totalPedidos, sub: `${activeOrders.length} activos`, icon: ShoppingBag, color: "text-[#C9A84C]", bg: "bg-[#F9F0E6]" },
          { label: "Total ventas", value: fmt(totalVentas), sub: "suma de pedidos", icon: TrendingUp, color: "text-green-600", bg: "bg-green-50" },
          { label: "Total cobrado", value: fmt(totalCobrado), sub: "pagos recibidos", icon: Package, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Ticket promedio", value: fmt(ticketPromedio), sub: "por pedido", icon: Users, color: "text-purple-600", bg: "bg-purple-50" },
        ].map(({ label, value, sub, icon: Icon, color, bg }) => (
          <div key={label} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className={`inline-flex w-9 h-9 rounded-xl items-center justify-center mb-3 ${bg} ${color}`}>
              <Icon size={16} />
            </div>
            <p className="text-xl font-bold text-gray-900 leading-none">{value}</p>
            <p className="text-xs font-medium text-gray-600 mt-1">{label}</p>
            <p className="text-[11px] text-gray-400">{sub}</p>
          </div>
        ))}
      </div>

      {/* Por cobrar */}
      {totalPorCobrar > 0 && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-2xl px-5 py-4">
          <AlertCircle size={18} className="text-red-400 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-red-600">Saldo pendiente total: {fmt(totalPorCobrar)}</p>
            <p className="text-xs text-red-400">Monto que aún no ha sido cobrado en todos los pedidos activos</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Ventas por mes */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-5">Ventas por mes</h2>
          {monthRows.length === 0 ? (
            <p className="text-xs text-gray-400">Sin datos</p>
          ) : (
            <div className="space-y-3">
              {monthRows.map(([key, { count, total }]) => (
                <div key={key} className="flex items-center gap-3">
                  <span className="text-xs text-gray-500 w-14 flex-shrink-0 capitalize">{monthLabel(key)}</span>
                  <div className="flex-1 bg-gray-50 rounded-full h-5 overflow-hidden">
                    <div
                      className="h-full bg-[#C9A84C]/80 rounded-full flex items-center justify-end pr-2 transition-all"
                      style={{ width: `${Math.max(8, (total / maxMonthTotal) * 100)}%` }}
                    >
                      <span className="text-[9px] font-bold text-white whitespace-nowrap">{fmt(total)}</span>
                    </div>
                  </div>
                  <span className="text-[11px] text-gray-400 w-12 text-right flex-shrink-0">{count} ped.</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pedidos por estado */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-5">Pedidos por estado</h2>
          <div className="space-y-3">
            {statusRows.map(([status, { count, total }]) => (
              <div key={status} className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full flex-shrink-0 ${STATUS_COLOR[status] ?? "bg-gray-300"}`} />
                <span className="text-xs text-gray-700 flex-1">{STATUS_LABELS[status] ?? status}</span>
                <span className="text-xs font-semibold text-gray-800 w-14 text-right">{fmt(total)}</span>
                <span className="text-[11px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full w-14 text-center flex-shrink-0">{count} ped.</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Productos más vendidos */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-gray-900 mb-5">Productos más vendidos</h2>
        {topProducts.length === 0 ? (
          <p className="text-xs text-gray-400">Sin datos</p>
        ) : (
          <div className="space-y-3">
            {topProducts.map(([name, { qty, revenue }], i) => (
              <div key={name} className="flex items-center gap-3">
                <span className="text-[11px] text-gray-300 w-5 text-right flex-shrink-0">{i + 1}</span>
                <span className="text-xs text-gray-700 flex-1 truncate">{name}</span>
                <div className="w-32 bg-gray-50 rounded-full h-4 overflow-hidden flex-shrink-0">
                  <div
                    className="h-full bg-[#C9A84C]/70 rounded-full"
                    style={{ width: `${Math.max(6, (revenue / maxRevenue) * 100)}%` }}
                  />
                </div>
                <span className="text-[11px] text-gray-400 w-14 text-right flex-shrink-0">{qty} pzas</span>
                <span className="text-xs font-semibold text-gray-800 w-20 text-right flex-shrink-0">{fmt(revenue)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Clientes top */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-50">
          <h2 className="text-sm font-semibold text-gray-900">Clientes con mayor compra</h2>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-50">
              <th className="text-left px-5 py-2.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Cliente</th>
              <th className="text-center px-4 py-2.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Pedidos</th>
              <th className="text-right px-5 py-2.5 text-[11px] font-semibold text-gray-400 uppercase tracking-wider">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {topClients.map(([name, { count, total }], i) => (
              <tr key={name} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-5 py-3 flex items-center gap-2.5">
                  <span className="text-[11px] text-gray-300 w-4">{i + 1}</span>
                  <div className="w-7 h-7 rounded-full bg-[#F9F0E6] flex items-center justify-center text-xs font-bold text-[#C9A84C]">
                    {name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-gray-800">{name}</span>
                </td>
                <td className="px-4 py-3 text-center">
                  <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{count}</span>
                </td>
                <td className="px-5 py-3 text-right">
                  <span className="text-sm font-bold text-[#C9A84C]">{fmt(total)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
