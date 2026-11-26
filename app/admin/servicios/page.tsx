
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AdminServicios() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("0");
  const [saving, setSaving] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [processingId, setProcessingId] = useState<number | null>(null);

  async function loadServices() {
    setLoading(true);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error al cargar servicios:", error);
      setErrorMessage("No se pudieron cargar los servicios.");
      setLoading(false);
      return;
    }

    setServices(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadServices();
  }, []);

  const filteredServices = services.filter((service) => {
    const search = searchTerm.toLowerCase();

    return (
      service.name?.toLowerCase().includes(search) ||
      service.category?.toLowerCase().includes(search) ||
      service.description?.toLowerCase().includes(search)
    );
  });

  const activeServices = services.filter(
    (service) => service.is_active
  ).length;

  const inactiveServices = services.filter(
    (service) => !service.is_active
  ).length;

  function resetForm() {
    setName("");
    setDescription("");
    setCategory("");
    setPrice("0");
    setEditingServiceId(null);
    setShowForm(false);
    setErrorMessage("");
  }

  async function handleAddService(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setErrorMessage("");

    const { error } = await supabase.from("services").insert([
      {
        name,
        description: description || null,
        category: category || null,
        price: Number(price),
      },
    ]);

    setSaving(false);

    if (error) {
      console.error("Error al registrar servicio:", error);
      setErrorMessage("No se pudo registrar el servicio.");
      return;
    }

    resetForm();
    await loadServices();
  }

  function startEditService(service: any) {
    setEditingServiceId(service.id);
    setName(service.name || "");
    setDescription(service.description || "");
    setCategory(service.category || "");
    setPrice(String(service.price ?? 0));
    setErrorMessage("");
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleUpdateService(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (editingServiceId === null) return;

    setSaving(true);
    setErrorMessage("");

    const { error } = await supabase
      .from("services")
      .update({
        name,
        description: description || null,
        category: category || null,
        price: Number(price),
      })
      .eq("id", editingServiceId);

    setSaving(false);

    if (error) {
      console.error("Error al actualizar servicio:", error);
      setErrorMessage("No se pudo actualizar el servicio.");
      return;
    }

    resetForm();
    await loadServices();
  }

  async function toggleServiceStatus(service: any) {
    setProcessingId(service.id);
    setErrorMessage("");

    const { error } = await supabase
      .from("services")
      .update({ is_active: !service.is_active })
      .eq("id", service.id);

    if (error) {
      console.error("Error al cambiar estado:", error);
      setErrorMessage("No se pudo cambiar el estado del servicio.");
      setProcessingId(null);
      return;
    }

    setServices((current) =>
      current.map((item) =>
        item.id === service.id
          ? { ...item, is_active: !service.is_active }
          : item
      )
    );

    setProcessingId(null);
  }

  async function handleDeleteService(id: number) {
    const confirmed = window.confirm(
      "¿Estás seguro de que deseas eliminar este servicio?"
    );

    if (!confirmed) return;

    setProcessingId(id);
    setErrorMessage("");

    const { error } = await supabase
      .from("services")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error al eliminar servicio:", error);
      setErrorMessage("No se pudo eliminar el servicio.");
      setProcessingId(null);
      return;
    }

    setServices((current) =>
      current.filter((service) => service.id !== id)
    );

    setProcessingId(null);
  }

  return (
    <main className="min-h-screen bg-[#F4F7FB] text-slate-900">
      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside className="hidden w-64 shrink-0 flex-col bg-[#080F1E] text-white md:flex">

          <div className="border-b border-white/10 px-6 py-7">
            <Link href="/admin" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-lg font-black">
                N
              </div>

              <div>
                <p className="text-lg font-bold tracking-wide">Nexxore</p>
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
              <Link href="/admin" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white">
                <span>▦</span> Resumen
              </Link>

              <Link href="/admin/cotizaciones" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white">
                <span>▤</span> Cotizaciones
              </Link>

              <Link href="/admin/clientes" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white">
                <span>♙</span> Clientes
              </Link>

              <Link href="/admin/servicios" className="flex items-center gap-3 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg">
                <span>◇</span> Servicios
              </Link>

              <Link href="/admin/productos" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white">
                <span>▣</span> Productos
              </Link>

              <Link href="/admin/categorias" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white">
                <span>▧</span> Categorías
              </Link>

              <Link href="/admin/configuracion" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white">
                <span>⚙</span> Configuración
              </Link>
            </nav>
          </div>

          <div className="mt-auto border-t border-white/10 p-6">
            <Link href="/" className="flex items-center gap-2 text-sm text-slate-400 transition hover:text-white">
              <span>↗</span> Volver al sitio web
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
                Servicios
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
            <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                  Gestión de servicios
                </h2>
                <p className="mt-2 text-sm text-slate-500 md:text-base">
                  Administra los servicios y precios de Nexxore Solutions.
                </p>
              </div>

              <button
                onClick={() => {
                  if (showForm) {
                    resetForm();
                  } else {
                    setEditingServiceId(null);
                    setName("");
                    setDescription("");
                    setCategory("");
                    setPrice("0");
                    setErrorMessage("");
                    setShowForm(true);
                  }
                }}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                {showForm ? "Cancelar" : "+ Nuevo servicio"}
              </button>
            </div>

            {/* ESTADÍSTICAS */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total de servicios
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-slate-900">
                    {services.length}
                  </p>
                  <span className="rounded-xl bg-slate-100 p-3 text-xl">
                    ◇
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Servicios activos
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-emerald-600">
                    {activeServices}
                  </p>
                  <span className="rounded-xl bg-emerald-50 p-3 text-xl text-emerald-600">
                    ✓
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Servicios inactivos
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-amber-600">
                    {inactiveServices}
                  </p>
                  <span className="rounded-xl bg-amber-50 p-3 text-xl text-amber-600">
                    ◷
                  </span>
                </div>
              </div>

            </div>

            {/* FORMULARIO */}
            {showForm && (
              <form
                onSubmit={
                  editingServiceId !== null
                    ? handleUpdateService
                    : handleAddService
                }
                className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="border-b border-slate-100 px-6 py-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                    Catálogo de servicios
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">
                    {editingServiceId !== null
                      ? "Editar servicio"
                      : "Registrar nuevo servicio"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Completa la información del servicio.
                  </p>
                </div>

                <div className="grid gap-5 p-6 md:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Nombre del servicio *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej. Desarrollo web"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Categoría
                    </label>
                    <input
                      type="text"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      placeholder="Ej. Desarrollo de software"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Precio (RD$) *
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Descripción
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={4}
                      placeholder="Describe brevemente el servicio..."
                      className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                </div>

                {errorMessage && (
                  <p className="mx-6 mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                    {errorMessage}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving
                      ? "Guardando..."
                      : editingServiceId !== null
                      ? "Guardar cambios"
                      : "Registrar servicio"}
                  </button>
                </div>
              </form>
            )}

            {/* BÚSQUEDA */}
            <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Buscar servicios
              </label>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Nombre, categoría o descripción..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-3 text-sm text-slate-500">
                Mostrando{" "}
                <strong className="text-slate-800">
                  {filteredServices.length}
                </strong>{" "}
                de{" "}
                <strong className="text-slate-800">
                  {services.length}
                </strong>{" "}
                servicios
              </p>
            </div>

            {/* MENSAJE DE ERROR */}
            {errorMessage && !showForm && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
                {errorMessage}
                <button
                  onClick={loadServices}
                  className="ml-3 font-semibold underline"
                >
                  Reintentar
                </button>
              </div>
            )}

            {/* TABLA */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

              <div className="border-b border-slate-100 px-5 py-5">
                <h3 className="font-bold text-slate-900">
                  Catálogo de servicios
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Los servicios activos se muestran en el sitio web público.
                </p>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                  <p className="mt-4 text-sm text-slate-500">
                    Cargando servicios...
                  </p>
                </div>
              ) : errorMessage ? (
                <div className="px-6 py-12 text-center text-sm text-red-600">
                  No se pudo mostrar el catálogo.
                </div>
              ) : filteredServices.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400">
                    ◇
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-800">
                    {services.length === 0
                      ? "Aún no hay servicios registrados"
                      : "No se encontraron servicios"}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {services.length === 0
                      ? "Aquí aparecerán los servicios de Nexxore Solutions."
                      : "Prueba con otro término de búsqueda."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[950px] text-left text-sm">

                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-4 font-semibold">Servicio</th>
                        <th className="px-5 py-4 font-semibold">Categoría</th>
                        <th className="px-5 py-4 font-semibold">Precio</th>
                        <th className="px-5 py-4 font-semibold">Estado</th>
                        <th className="px-5 py-4 font-semibold">Acciones</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredServices.map((service) => (
                        <tr
                          key={service.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-5 py-4">
                            <p className="font-semibold text-slate-900">
                              {service.name}
                            </p>
                            <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                              {service.description || "Sin descripción"}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {service.category || "—"}
                          </td>

                          <td className="px-5 py-4 whitespace-nowrap font-semibold text-slate-800">
                            RD$ {Number(service.price).toLocaleString("es-DO", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                service.is_active
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {service.is_active ? "Activo" : "Inactivo"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => startEditService(service)}
                                className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                              >
                                Editar
                              </button>

                              <button
                                disabled={processingId === service.id}
                                onClick={() => toggleServiceStatus(service)}
                                className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                                  service.is_active
                                    ? "bg-amber-50 text-amber-600 hover:bg-amber-100"
                                    : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                }`}
                              >
                                {processingId === service.id
                                  ? "Procesando..."
                                  : service.is_active
                                  ? "Desactivar"
                                  : "Activar"}
                              </button>

                              <button
                                disabled={processingId === service.id}
                                onClick={() => handleDeleteService(service.id)}
                                className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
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
    </main>
  );
}
