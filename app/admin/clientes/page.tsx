
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AdminClientes() {
  const [clients, setClients] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingClientId, setEditingClientId] = useState<number | null>(null);

  async function loadClients() {
    setLoading(true);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("clients")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error al cargar clientes:", error);
      setErrorMessage(
        "No se pudieron cargar los clientes. Intenta nuevamente más tarde."
      );
    } else {
      setClients(data ?? []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadClients();
  }, []);

  const filteredClients = clients.filter((client) => {
    const search = searchTerm.toLowerCase();

    return (
      client.full_name?.toLowerCase().includes(search) ||
      client.email?.toLowerCase().includes(search) ||
      client.business_name?.toLowerCase().includes(search) ||
      client.phone?.toLowerCase().includes(search)
    );
  });

  function resetForm() {
    setFullName("");
    setEmail("");
    setPhone("");
    setBusinessName("");
    setNotes("");
    setEditingClientId(null);
    setShowForm(false);
    setErrorMessage("");
  }

  async function handleAddClient(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setErrorMessage("");

    const { error } = await supabase.from("clients").insert([
      {
        full_name: fullName,
        email: email || null,
        phone: phone || null,
        business_name: businessName || null,
        notes: notes || null,
      },
    ]);

    setSaving(false);

    if (error) {
      console.error("Error al registrar cliente:", error);
      setErrorMessage("No se pudo registrar el cliente.");
      return;
    }

    resetForm();
    await loadClients();
  }

  function startEditClient(client: any) {
    setEditingClientId(client.id);
    setFullName(client.full_name || "");
    setEmail(client.email || "");
    setPhone(client.phone || "");
    setBusinessName(client.business_name || "");
    setNotes(client.notes || "");
    setErrorMessage("");
    setShowForm(true);

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleUpdateClient(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (editingClientId === null) return;

    setSaving(true);
    setErrorMessage("");

    const { error } = await supabase
      .from("clients")
      .update({
        full_name: fullName,
        email: email || null,
        phone: phone || null,
        business_name: businessName || null,
        notes: notes || null,
      })
      .eq("id", editingClientId);

    setSaving(false);

    if (error) {
      console.error("Error al actualizar cliente:", error);
      setErrorMessage("No se pudieron actualizar los datos del cliente.");
      return;
    }

    resetForm();
    await loadClients();
  }

  async function handleDeleteClient(id: number) {
    const confirmed = window.confirm(
      "¿Estás seguro de que deseas eliminar este cliente?"
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("clients")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Error al eliminar cliente:", error);
      setErrorMessage("No se pudo eliminar el cliente.");
      return;
    }

    setClients((currentClients) =>
      currentClients.filter((client) => client.id !== id)
    );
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

              <Link href="/admin/clientes" className="flex items-center gap-3 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg">
                <span>♙</span> Clientes
              </Link>

              <Link href="/admin/servicios" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white">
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

        {/* CONTENIDO */}
        <div className="min-w-0 flex-1">

          {/* HEADER */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 md:px-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Gestión administrativa
              </p>
              <h1 className="mt-1 text-xl font-bold text-slate-900 md:text-2xl">
                Clientes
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
                  Gestión de clientes
                </h2>
                <p className="mt-2 text-sm text-slate-500 md:text-base">
                  Organiza y administra la información de tus clientes.
                </p>
              </div>

              <button
                onClick={() => {
                  if (showForm) {
                    resetForm();
                  } else {
                    setEditingClientId(null);
                    setErrorMessage("");
                    setShowForm(true);
                  }
                }}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                {showForm ? "Cancelar" : "+ Nuevo cliente"}
              </button>
            </div>

            {/* ESTADÍSTICAS */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total de clientes
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-slate-900">
                    {clients.length}
                  </p>
                  <span className="rounded-xl bg-blue-50 p-3 text-xl text-blue-600">
                    ♙
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Con correo electrónico
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-slate-900">
                    {clients.filter((client) => client.email).length}
                  </p>
                  <span className="rounded-xl bg-emerald-50 p-3 text-xl text-emerald-600">
                    @
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-1">
                <p className="text-sm font-medium text-slate-500">
                  Con teléfono registrado
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-slate-900">
                    {clients.filter((client) => client.phone).length}
                  </p>
                  <span className="rounded-xl bg-violet-50 p-3 text-xl text-violet-600">
                    ☎
                  </span>
                </div>
              </div>

            </div>

            {/* FORMULARIO */}
            {showForm && (
              <form
                onSubmit={
                  editingClientId !== null
                    ? handleUpdateClient
                    : handleAddClient
                }
                className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="border-b border-slate-100 px-6 py-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                    Base de datos de clientes
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">
                    {editingClientId !== null
                      ? "Editar información del cliente"
                      : "Registrar nuevo cliente"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Completa los datos para guardar la información.
                  </p>
                </div>

                <div className="grid gap-5 p-6 md:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Nombre completo *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nombre del cliente"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="correo@ejemplo.com"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Teléfono
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="809-000-0000"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Nombre del negocio
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Nombre del negocio"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Notas adicionales
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={4}
                      placeholder="Información adicional del cliente..."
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
                      : editingClientId !== null
                      ? "Guardar cambios"
                      : "Registrar cliente"}
                  </button>
                </div>
              </form>
            )}

            {/* BÚSQUEDA */}
            <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Buscar clientes
              </label>

              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Nombre, correo, negocio o teléfono..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-3 text-sm text-slate-500">
                Mostrando{" "}
                <strong className="text-slate-800">
                  {filteredClients.length}
                </strong>{" "}
                de{" "}
                <strong className="text-slate-800">
                  {clients.length}
                </strong>{" "}
                clientes
              </p>
            </div>

            {/* MENSAJES DE ERROR */}
            {errorMessage && !showForm && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
                {errorMessage}
                <button
                  onClick={loadClients}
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
                  Directorio de clientes
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Información almacenada en Supabase
                </p>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                  <p className="mt-4 text-sm text-slate-500">
                    Cargando clientes...
                  </p>
                </div>
              ) : errorMessage ? (
                <div className="px-6 py-12 text-center text-sm text-red-600">
                  No se pudo mostrar el directorio.
                </div>
              ) : filteredClients.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400">
                    ♙
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-800">
                    {clients.length === 0
                      ? "Aún no hay clientes registrados"
                      : "No se encontraron clientes"}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {clients.length === 0
                      ? "Aquí aparecerán los clientes que registres."
                      : "Prueba con otro término de búsqueda."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">

                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-4 font-semibold">Cliente</th>
                        <th className="px-5 py-4 font-semibold">Negocio</th>
                        <th className="px-5 py-4 font-semibold">Correo</th>
                        <th className="px-5 py-4 font-semibold">Teléfono</th>
                        <th className="px-5 py-4 font-semibold">Acciones</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredClients.map((client) => (
                        <tr
                          key={client.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                                {client.full_name?.charAt(0)?.toUpperCase() || "C"}
                              </div>
                              <span className="font-semibold text-slate-900">
                                {client.full_name}
                              </span>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {client.business_name || "—"}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {client.email || "—"}
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {client.phone || "—"}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => startEditClient(client)}
                                className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                              >
                                Editar
                              </button>

                              <button
                                onClick={() => handleDeleteClient(client.id)}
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
    </main>
  );
}
