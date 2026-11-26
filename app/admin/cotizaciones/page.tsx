
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AdminQuotes() {
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedQuote, setSelectedQuote] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [updatingQuoteId, setUpdatingQuoteId] = useState<number | null>(null);

  useEffect(() => {
    async function loadQuotes() {
      const { data, error } = await supabase
        .from("quote_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error al cargar las cotizaciones:", error);
      } else {
        setQuotes(data ?? []);
      }

      setLoading(false);
    }

    loadQuotes();
  }, []);

  const filteredQuotes = quotes.filter((quote) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      quote.full_name?.toLowerCase().includes(search) ||
      quote.email?.toLowerCase().includes(search) ||
      quote.business_name?.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" || quote.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const pendingQuotes = quotes.filter(
    (quote) => quote.status === "pending"
  ).length;

  const inProgressQuotes = quotes.filter(
    (quote) => quote.status === "in_progress"
  ).length;

  const completedQuotes = quotes.filter(
    (quote) => quote.status === "completed"
  ).length;

  function formatDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Fecha no disponible";

    const day = String(date.getUTCDate()).padStart(2, "0");
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const year = date.getUTCFullYear();
    const hours = String(date.getUTCHours()).padStart(2, "0");
    const minutes = String(date.getUTCMinutes()).padStart(2, "0");

    return `${day}/${month}/${year} ${hours}:${minutes} UTC`;
  }

  function getStatusLabel(status: string) {
    if (status === "pending") return "Pendiente";
    if (status === "in_progress") return "En proceso";
    if (status === "completed") return "Completada";
    return status;
  }

  function getStatusStyle(status: string) {
    if (status === "pending") {
      return "bg-amber-100 text-amber-700";
    }

    if (status === "in_progress") {
      return "bg-blue-100 text-blue-700";
    }

    if (status === "completed") {
      return "bg-emerald-100 text-emerald-700";
    }

    return "bg-slate-100 text-slate-600";
  }

  async function updateQuoteStatus(id: number, status: string) {
    setUpdatingQuoteId(id);

    const { error } = await supabase
      .from("quote_requests")
      .update({ status })
      .eq("id", id);

    if (error) {
      console.error("Error al actualizar estado:", error);
      alert("No se pudo actualizar el estado.");
      setUpdatingQuoteId(null);
      return;
    }

    setQuotes((currentQuotes) =>
      currentQuotes.map((quote) =>
        quote.id === id ? { ...quote, status } : quote
      )
    );

    setSelectedQuote((current: any) =>
      current?.id === id ? { ...current, status } : current
    );

    setUpdatingQuoteId(null);
  }

  async function deleteQuote(id: number) {
    const confirmed = window.confirm(
      "¿Estás seguro de que deseas eliminar esta cotización?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("quote_requests")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error al eliminar cotización:", error);
      alert("No se pudo eliminar la cotización.");
      return;
    }

    setQuotes((currentQuotes) =>
      currentQuotes.filter((quote) => quote.id !== id)
    );

    setSelectedQuote(null);
  }

  return (
    <main className="min-h-screen bg-[#F4F7FB] text-slate-900">

      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-[#080F1E] text-white md:flex">

          <div className="border-b border-white/10 px-6 py-7">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-black">
                N
              </div>

              <div>
                <p className="text-lg font-bold tracking-wide">
                  Nexxore
                </p>
                <p className="text-xs text-slate-400">
                  Solutions · Admin
                </p>
              </div>
            </Link>
          </div>

          <div className="px-5 pt-7">
            <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">
              Menú principal
            </p>

            <nav className="space-y-2">

              <Link
                href="/admin"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <span>▦</span>
                Resumen
              </Link>

              <Link
                href="/admin/cotizaciones"
                className="flex items-center gap-3 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/30"
              >
                <span>▤</span>
                Cotizaciones
              </Link>

              <Link
                href="/admin/clientes"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <span>♙</span>
                Clientes
              </Link>

              <Link
                href="/admin/servicios"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <span>◇</span>
                Servicios
              </Link>

              <Link
                href="/admin/productos"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <span>▣</span>
                Productos
              </Link>

              <Link
                href="/admin/categorias"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <span>▧</span>
                Categorías
              </Link>

              <Link
                href="/admin/configuracion"
                className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <span>⚙</span>
                Configuración
              </Link>

            </nav>
          </div>

          <div className="mt-auto border-t border-white/10 p-6">
            <Link
              href="/"
              className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
            >
              <span>↗</span>
              Volver al sitio web
            </Link>
          </div>

        </aside>

        {/* CONTENIDO PRINCIPAL */}
        <div className="min-w-0 flex-1">

          {/* HEADER */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 md:px-9">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Gestión administrativa
              </p>

              <h1 className="mt-1 text-xl font-bold text-slate-900 md:text-2xl">
                Cotizaciones
              </h1>
            </div>

            <Link
              href="/admin"
              className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Ir al dashboard
            </Link>

          </header>

          <div className="mx-auto max-w-7xl p-5 md:p-9">

            {/* INTRODUCCIÓN */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                Solicitudes de cotización
              </h2>

              <p className="mt-2 text-sm text-slate-500 md:text-base">
                Consulta, organiza y administra las solicitudes recibidas por Nexxore Solutions.
              </p>
            </div>

            {/* ESTADÍSTICAS */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total de cotizaciones
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-slate-900">
                    {quotes.length}
                  </p>
                  <span className="rounded-xl bg-slate-100 p-3 text-xl">
                    ▤
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Pendientes
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-amber-600">
                    {pendingQuotes}
                  </p>
                  <span className="rounded-xl bg-amber-50 p-3 text-xl">
                    ◷
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  En proceso
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-blue-600">
                    {inProgressQuotes}
                  </p>
                  <span className="rounded-xl bg-blue-50 p-3 text-xl">
                    ↻
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Completadas
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-emerald-600">
                    {completedQuotes}
                  </p>
                  <span className="rounded-xl bg-emerald-50 p-3 text-xl">
                    ✓
                  </span>
                </div>
              </div>

            </div>

            {/* BÚSQUEDA Y FILTROS */}
            <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

              <div className="flex flex-col gap-4 md:flex-row">

                <div className="flex-1">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Buscar cotizaciones
                  </label>

                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Nombre, correo electrónico o negocio..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="w-full md:w-64">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Filtrar por estado
                  </label>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:bg-white"
                  >
                    <option value="all">Todos los estados</option>
                    <option value="pending">Pendientes</option>
                    <option value="in_progress">En proceso</option>
                    <option value="completed">Completadas</option>
                  </select>
                </div>

              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-slate-500">
                  Mostrando <strong className="text-slate-800">{filteredQuotes.length}</strong> de{" "}
                  <strong className="text-slate-800">{quotes.length}</strong> cotizaciones
                </p>

                {(searchTerm || statusFilter !== "all") && (
                  <button
                    onClick={() => {
                      setSearchTerm("");
                      setStatusFilter("all");
                    }}
                    className="text-sm font-semibold text-blue-600 hover:text-blue-800"
                  >
                    Limpiar filtros
                  </button>
                )}
              </div>

            </div>

            {/* TABLA */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
                <div>
                  <h3 className="font-bold text-slate-900">
                    Registro de solicitudes
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Información recibida a través del sitio web
                  </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  Actualizado desde Supabase
                </span>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                  <p className="mt-4 text-sm text-slate-500">
                    Cargando cotizaciones...
                  </p>
                </div>
              ) : quotes.length === 0 ? (
                <div className="px-6 py-20 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400">
                    ▤
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-800">
                    Todavía no hay cotizaciones
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Las nuevas solicitudes aparecerán aquí.
                  </p>
                </div>
              ) : filteredQuotes.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <p className="font-semibold text-slate-700">
                    No se encontraron resultados
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Prueba cambiando la búsqueda o los filtros.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1050px] text-left text-sm">

                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-4 font-semibold">Cliente</th>
                        <th className="px-5 py-4 font-semibold">Fecha</th>
                        <th className="px-5 py-4 font-semibold">Negocio</th>
                        <th className="px-5 py-4 font-semibold">Servicio</th>
                        <th className="px-5 py-4 font-semibold">Presupuesto</th>
                        <th className="px-5 py-4 font-semibold">Estado</th>
                        <th className="px-5 py-4 font-semibold">Acciones</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">

                      {filteredQuotes.map((quote) => (
                        <tr
                          key={quote.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-900">
                              {quote.full_name}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {quote.email}
                            </p>
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                            {formatDate(quote.created_at)}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {quote.business_name || "No especificado"}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {quote.service}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {quote.budget || "No especificado"}
                          </td>

                          <td className="px-5 py-4">
                            <div className="space-y-2">
                              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(quote.status)}`}>
                                {getStatusLabel(quote.status)}
                              </span>

                              <select
                                value={quote.status || "pending"}
                                disabled={updatingQuoteId === quote.id}
                                onChange={(e) =>
                                  updateQuoteStatus(quote.id, e.target.value)
                                }
                                className="block w-36 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-700 outline-none focus:border-blue-500 disabled:opacity-50"
                              >
                                <option value="pending">Pendiente</option>
                                <option value="in_progress">En proceso</option>
                                <option value="completed">Completada</option>
                              </select>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setSelectedQuote(quote)}
                                className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                              >
                                Ver detalles
                              </button>

                              <button
                                onClick={() => deleteQuote(quote.id)}
                                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                    </tbody>
                  </table>
                </div>
              )}

            </div>

            <p className="mt-6 text-center text-xs text-slate-400">
              Nexxore Solutions · Panel administrativo
            </p>

          </div>
        </div>
      </div>

      {/* MODAL DE DETALLES */}
      {selectedQuote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#080F1E]/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedQuote(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                  Nexxore Solutions
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-900">
                  Detalles de cotización
                </h2>
              </div>

              <button
                onClick={() => setSelectedQuote(null)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-xl text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
              >
                ×
              </button>
            </div>

            <div className="space-y-5 p-6">

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Cliente
                  </p>
                  <p className="mt-1 font-semibold text-slate-900">
                    {selectedQuote.full_name}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Correo electrónico
                  </p>
                  <p className="mt-1 break-all text-sm text-slate-700">
                    {selectedQuote.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Fecha de recepción
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {formatDate(selectedQuote.created_at)}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Negocio
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {selectedQuote.business_name || "No especificado"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Servicio solicitado
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {selectedQuote.service}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Presupuesto
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {selectedQuote.budget || "No especificado"}
                  </p>
                </div>

              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Estado actual
                </p>

                <span className={`mt-2 inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${getStatusStyle(selectedQuote.status)}`}>
                  {getStatusLabel(selectedQuote.status)}
                </span>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Descripción del proyecto
                </p>

                <p className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-100 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                  {selectedQuote.project_description || "Sin descripción."}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Actualizar estado
                </label>

                <select
                  value={selectedQuote.status || "pending"}
                  disabled={updatingQuoteId === selectedQuote.id}
                  onChange={(e) =>
                    updateQuoteStatus(selectedQuote.id, e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 disabled:opacity-50"
                >
                  <option value="pending">Pendiente</option>
                  <option value="in_progress">En proceso</option>
                  <option value="completed">Completada</option>
                </select>
              </div>

            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:flex-row sm:justify-between">

              <button
                onClick={() => deleteQuote(selectedQuote.id)}
                className="rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                Eliminar cotización
              </button>

              <button
                onClick={() => setSelectedQuote(null)}
                className="rounded-xl bg-[#080F1E] px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Cerrar detalles
              </button>

            </div>

          </div>
        </div>
      )}

    </main>
  );
}
