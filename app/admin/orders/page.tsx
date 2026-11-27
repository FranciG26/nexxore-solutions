
"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

const statuses = [
  { value: "pending", label: "Pendiente" },
  { value: "confirmed", label: "Confirmado" },
  { value: "in_progress", label: "En desarrollo" },
  { value: "testing", label: "En pruebas" },
  { value: "completed", label: "Completado" },
  { value: "cancelled", label: "Cancelado" },
];

type Order = {
  id: number;
  created_at: string;
  description: string;
  status: string;
  progress: number;
  total_price: number | null;
  estimated_delivery: string | null;
  customer: {
    full_name: string;
    phone: string | null;
    business_name: string | null;
  } | null;
  product: { name: string } | null;
  service: { name: string } | null;
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [status, setStatus] = useState("pending");
  const [progress, setProgress] = useState(0);
  const [price, setPrice] = useState("");
  const [delivery, setDelivery] = useState("");

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function loadOrders() {
    setLoading(true);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("orders")
      .select(`
        *,
        customer:customer_profiles!orders_customer_id_fkey(
          full_name,
          phone,
          business_name
        ),
        product:products!orders_product_id_fkey(name),
        service:services!orders_service_id_fkey(name)
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage(error.message);
    } else {
      setOrders((data ?? []) as unknown as Order[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadOrders();
  }, []);

  function getStatusLabel(value: string) {
    return statuses.find((item) => item.value === value)?.label ?? value;
  }

  function getOrderName(order: Order) {
    return order.product?.name ??
      order.service?.name ??
      "Proyecto personalizado";
  }

  function openOrder(order: Order) {
    setSelectedOrder(order);
    setStatus(order.status);
    setProgress(order.progress);
    setPrice(order.total_price?.toString() ?? "");
    setDelivery(order.estimated_delivery ?? "");
    setErrorMessage("");
    setSuccessMessage("");
  }

  async function handleUpdateOrder(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedOrder || saving) return;

    setErrorMessage("");
    setSuccessMessage("");

    const totalPrice = price.trim() === "" ? null : Number(price);

    if (
      totalPrice !== null &&
      (!Number.isFinite(totalPrice) || totalPrice < 0)
    ) {
      setErrorMessage("Introduce un precio válido.");
      return;
    }

    if (!Number.isInteger(progress) || progress < 0 || progress > 100) {
      setErrorMessage("El progreso debe estar entre 0 y 100.");
      return;
    }

    setSaving(true);

    const finalProgress = status === "completed" ? 100 : progress;

    const { data, error } = await supabase
      .from("orders")
      .update({
        status,
        progress: finalProgress,
        total_price: totalPrice,
        estimated_delivery: delivery || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", selectedOrder.id)
      .select("id")
      .single();

    if (error || !data) {
      setErrorMessage(error?.message ?? "No se pudo actualizar el pedido.");
      setSaving(false);
      return;
    }

    setSelectedOrder(null);
    await loadOrders();
    setSuccessMessage("Pedido actualizado correctamente.");
    setSaving(false);
  }

  const filteredOrders = orders.filter((order) => {
    const search = searchTerm.toLowerCase().trim();

    const matchesSearch = [
      String(order.id),
      order.customer?.full_name,
      order.customer?.business_name,
      getOrderName(order),
    ].some((value) => value?.toLowerCase().includes(search));

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const stats = [
    {
      label: "Total de pedidos",
      value: orders.length,
      color: "text-blue-600",
    },
    {
      label: "Pendientes",
      value: orders.filter((o) => o.status === "pending").length,
      color: "text-amber-600",
    },
    {
      label: "En desarrollo",
      value: orders.filter((o) => o.status === "in_progress").length,
      color: "text-indigo-600",
    },
    {
      label: "Completados",
      value: orders.filter((o) => o.status === "completed").length,
      color: "text-green-600",
    },
  ];

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500";

  return (
    <main className="min-h-screen bg-slate-100 p-5 text-slate-900 md:p-10">
      <div className="mx-auto max-w-7xl">

        <a
          href="/admin"
          className="text-sm font-semibold text-blue-600"
        >
          ← Volver al panel administrativo
        </a>

        <div className="mb-8 mt-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
              Nexxore Control
            </p>

            <h1 className="mt-2 text-3xl font-bold">
              Gestión de pedidos
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Administra las solicitudes y proyectos de tus clientes.
            </p>
          </div>

          <button
            onClick={loadOrders}
            disabled={loading || saving}
            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white disabled:opacity-50"
          >
            Actualizar pedidos
          </button>
        </div>

        {/* ESTADISTICAS */}

        <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-500">
                {stat.label}
              </p>

              <p className={`mt-3 text-3xl font-bold ${stat.color}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* MENSAJES */}

        {errorMessage && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {successMessage}
          </div>
        )}

        {/* BUSQUEDA Y FILTROS */}

        <div className="mb-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2">

          <input
            type="text"
            placeholder="Buscar pedidos, clientes o proyectos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={inputClass}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={inputClass}
          >
            <option value="all">Todos los estados</option>

            {statuses.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

        </div>

        {/* LISTADO DE PEDIDOS */}

        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center text-slate-500">
            Cargando pedidos...
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">

            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Pedido</th>
                  <th className="p-4">Cliente</th>
                  <th className="p-4">Proyecto</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4">Progreso</th>
                  <th className="p-4">Precio</th>
                  <th className="p-4">Acciones</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-slate-100 hover:bg-slate-50"
                  >
                    <td className="p-4 font-bold text-blue-600">
                      #{String(order.id).padStart(4, "0")}
                    </td>

                    <td className="p-4">
                      <p className="font-semibold">
                        {order.customer?.full_name ?? "Sin nombre"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {order.customer?.business_name ?? ""}
                      </p>
                    </td>

                    <td className="p-4 font-medium">
                      {getOrderName(order)}
                    </td>

                    <td className="p-4">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        {getStatusLabel(order.status)}
                      </span>
                    </td>

                    <td className="p-4">
                      <p className="mb-2 font-semibold">
                        {order.progress}%
                      </p>

                      <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-blue-600"
                          style={{ width: `${order.progress}%` }}
                        />
                      </div>
                    </td>

                    <td className="p-4">
                      {order.total_price !== null
                        ? `RD$${Number(order.total_price).toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}`
                        : "Por confirmar"}
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => openOrder(order)}
                        className="rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
                      >
                        Gestionar
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-10 text-center text-slate-500"
                    >
                      No se encontraron pedidos.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>

          </div>
        )}

        {/* VENTANA DE GESTION */}

        {selectedOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">

            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-title"
              className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl md:p-8"
            >

              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                    Pedido #{String(selectedOrder.id).padStart(4, "0")}
                  </p>

                  <h2 id="order-title" className="mt-2 text-2xl font-bold">
                    {getOrderName(selectedOrder)}
                  </h2>
                </div>

                <button
                  onClick={() => setSelectedOrder(null)}
                  disabled={saving}
                  aria-label="Cerrar ventana"
                  className="rounded-lg bg-slate-100 px-3 py-2 text-slate-600"
                >
                  ✕
                </button>
              </div>

              <div className="mb-6 space-y-3 rounded-2xl bg-slate-50 p-5 text-sm">

                <p>
                  <strong>Cliente:</strong>{" "}
                  {selectedOrder.customer?.full_name ?? "Sin nombre"}
                </p>

                <p>
                  <strong>Empresa:</strong>{" "}
                  {selectedOrder.customer?.business_name ?? "No indicada"}
                </p>

                <p>
                  <strong>Teléfono:</strong>{" "}
                  {selectedOrder.customer?.phone ?? "No indicado"}
                </p>

                <div>
                  <p className="font-bold">Descripción del proyecto:</p>

                  <p className="mt-2 whitespace-pre-wrap break-words text-slate-600">
                    {selectedOrder.description}
                  </p>
                </div>

              </div>

              <form
                onSubmit={handleUpdateOrder}
                className="space-y-5"
              >

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Estado del proyecto
                  </label>

                  <select
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value);

                      if (e.target.value === "completed") {
                        setProgress(100);
                      }
                    }}
                    className={inputClass}
                  >
                    {statuses.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="mb-3 flex justify-between">
                    <label className="text-sm font-semibold">
                      Progreso del proyecto
                    </label>

                    <span className="font-bold text-blue-600">
                      {progress}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={progress}
                    disabled={status === "completed"}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />

                  <div className="mt-1 flex justify-between text-xs text-slate-500">
                    <span>0%</span>
                    <span>100%</span>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Precio acordado (RD$)
                    </label>

                    <input
                      type="number"
                      min="0"
                      max="9999999999.99"
                      step="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="Por confirmar"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold">
                      Fecha estimada de entrega
                    </label>

                    <input
                      type="date"
                      value={delivery}
                      onChange={(e) => setDelivery(e.target.value)}
                      className={inputClass}
                    />
                  </div>

                </div>

                {errorMessage && (
                  <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-xl bg-blue-600 px-5 py-4 font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Guardando cambios..." : "Guardar cambios"}
                </button>

              </form>

            </div>

          </div>
        )}

      </div>
    </main>
  );
}
