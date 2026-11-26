
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AdminCategorias() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  async function loadCategories() {
    setLoading(true);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("service_categories")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setErrorMessage("No se pudieron cargar las categorías.");
      setLoading(false);
      return;
    }

    setCategories(data || []);
    setLoading(false);
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function resetForm() {
    setName("");
    setDescription("");
    setEditingCategoryId(null);
    setShowForm(false);
  }

  function startEditCategory(category: any) {
    setEditingCategoryId(category.id);
    setName(category.name);
    setDescription(category.description || "");
    setShowForm(true);
    setErrorMessage("");
    setSuccessMessage("");
  }

  async function handleSaveCategory(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const categoryData = {
      name: name.trim(),
      description: description.trim() || null,
    };

    const result = editingCategoryId !== null
      ? await supabase
          .from("service_categories")
          .update(categoryData)
          .eq("id", editingCategoryId)
      : await supabase
          .from("service_categories")
          .insert(categoryData);

    if (result.error) {
      setErrorMessage(
        result.error.code === "23505"
          ? "Ya existe una categoría con ese nombre."
          : "No se pudo guardar la categoría."
      );
      setSaving(false);
      return;
    }

    setSuccessMessage(
      editingCategoryId !== null
        ? "Categoría actualizada correctamente."
        : "Categoría creada correctamente."
    );

    resetForm();
    await loadCategories();
    setSaving(false);
  }

  async function handleDeleteCategory(id: number) {
    const confirmed = window.confirm(
      "¿Estás seguro de que deseas eliminar esta categoría? Los productos relacionados quedarán sin categoría."
    );

    if (!confirmed) return;

    setProcessingId(id);
    setErrorMessage("");
    setSuccessMessage("");

    const { error } = await supabase
      .from("service_categories")
      .delete()
      .eq("id", id);

    if (error) {
      setErrorMessage(
        "No se pudo eliminar. Comprueba si existen restricciones relacionadas."
      );
      setProcessingId(null);
      return;
    }

    setCategories((current) =>
      current.filter((category) => category.id !== id)
    );

    setSuccessMessage("Categoría eliminada correctamente.");
    setProcessingId(null);
  }

  async function toggleCategoryStatus(category: any) {
    setProcessingId(category.id);
    setErrorMessage("");
    setSuccessMessage("");

    const { error } = await supabase
      .from("service_categories")
      .update({ is_active: !category.is_active })
      .eq("id", category.id);

    if (error) {
      setErrorMessage("No se pudo cambiar el estado de la categoría.");
      setProcessingId(null);
      return;
    }

    setCategories((current) =>
      current.map((item) =>
        item.id === category.id
          ? { ...item, is_active: !item.is_active }
          : item
      )
    );

    setSuccessMessage(
      category.is_active
        ? "Categoría desactivada correctamente."
        : "Categoría activada correctamente."
    );

    setProcessingId(null);
  }

  const filteredCategories = categories.filter((category) => {
    const search = searchTerm.toLowerCase();

    return (
      category.name?.toLowerCase().includes(search) ||
      category.description?.toLowerCase().includes(search)
    );
  });

  const activeCategories = categories.filter(
    (category) => category.is_active
  ).length;

  const inactiveCategories = categories.length - activeCategories;

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 flex-col bg-[#080F1E] p-6 text-white lg:flex">
          <Link href="/admin" className="mb-10">
            <h2 className="text-2xl font-bold tracking-tight">
              Nexxore<span className="text-blue-400">.</span>
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              SOLUTIONS ADMIN
            </p>
          </Link>

          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Principal
          </p>

          <nav className="space-y-2">
            <Link href="/admin" className="block rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10">
              Resumen
            </Link>
            <Link href="/admin/cotizaciones" className="block rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10">
              Cotizaciones
            </Link>
            <Link href="/admin/clientes" className="block rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10">
              Clientes
            </Link>
            <Link href="/admin/servicios" className="block rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10">
              Servicios
            </Link>
            <Link href="/admin/productos" className="block rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10">
              Productos
            </Link>
            <Link href="/admin/categorias" className="block rounded-xl border border-blue-400/20 bg-blue-500/15 px-4 py-3 text-sm font-semibold text-blue-300">
              Categorías
            </Link>
            <Link href="/admin/configuracion" className="block rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10">
              Configuración
            </Link>
          </nav>

          <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-sm font-semibold">Nexxore Solutions</p>
            <p className="mt-1 text-xs text-slate-400">
              Tu camino a la digitalización.
            </p>
            <Link href="/" className="mt-4 block text-xs font-semibold text-blue-300 hover:text-blue-200">
              ← Volver al sitio web
            </Link>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="flex flex-col gap-3 border-b border-slate-200 bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
                Administración
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight">
                Categorías
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Organiza y administra las categorías de tus productos y servicios.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                href="/admin"
                className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Panel principal
              </Link>
              <button
                onClick={() => {
                  if (showForm) {
                    resetForm();
                  } else {
                    resetForm();
                    setShowForm(true);
                    setErrorMessage("");
                    setSuccessMessage("");
                  }
                }}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                {showForm ? "Cancelar" : "+ Nueva categoría"}
              </button>
            </div>
          </header>

          <div className="p-5 sm:p-8">
            {errorMessage && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                {successMessage}
              </div>
            )}

            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Total de categorías</p>
                <p className="mt-3 text-3xl font-bold">{categories.length}</p>
                <p className="mt-1 text-xs text-slate-400">Registradas en el sistema</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Categorías activas</p>
                <p className="mt-3 text-3xl font-bold text-green-600">{activeCategories}</p>
                <p className="mt-1 text-xs text-slate-400">Disponibles para utilizar</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Categorías inactivas</p>
                <p className="mt-3 text-3xl font-bold text-amber-600">{inactiveCategories}</p>
                <p className="mt-1 text-xs text-slate-400">Actualmente desactivadas</p>
              </div>
            </div>

            {showForm && (
              <form
                onSubmit={handleSaveCategory}
                className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-bold">
                      {editingCategoryId !== null
                        ? "Editar categoría"
                        : "Registrar nueva categoría"}
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Completa la información de la categoría.
                    </p>
                  </div>
                  <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {editingCategoryId !== null ? "Modo edición" : "Nueva categoría"}
                  </span>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Nombre de la categoría *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                      placeholder="Ej. Desarrollo de software"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Descripción
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      maxLength={500}
                      rows={3}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                      placeholder="Describe esta categoría..."
                    />
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={saving || !name.trim()}
                    className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving
                      ? "Guardando..."
                      : editingCategoryId !== null
                        ? "Guardar cambios"
                        : "Crear categoría"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Categorías registradas
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Consulta y administra tus categorías.
                  </p>
                </div>

                <div className="w-full sm:max-w-xs">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar por nombre o descripción..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              {loading ? (
                <div className="py-16 text-center">
                  <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                  <p className="mt-4 text-sm text-slate-500">
                    Cargando categorías...
                  </p>
                </div>
              ) : filteredCategories.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl">
                    ◈
                  </div>
                  <h3 className="mt-4 font-bold text-slate-800">
                    {searchTerm
                      ? "No se encontraron categorías"
                      : "Aún no hay categorías"}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {searchTerm
                      ? "Intenta con otro término de búsqueda."
                      : "Crea tu primera categoría para organizar el catálogo."}
                  </p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left text-sm">
                      <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-6 py-4">Categoría</th>
                          <th className="px-6 py-4">Descripción</th>
                          <th className="px-6 py-4">Estado</th>
                          <th className="px-6 py-4">Acciones</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {filteredCategories.map((category) => (
                          <tr key={category.id} className="transition hover:bg-slate-50/70">
                            <td className="px-6 py-5">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 font-bold text-blue-600">
                                  {category.name?.charAt(0).toUpperCase()}
                                </div>
                                <span className="font-semibold text-slate-800">
                                  {category.name}
                                </span>
                              </div>
                            </td>

                            <td className="max-w-xs px-6 py-5 text-slate-500">
                              <p className="line-clamp-2">
                                {category.description || "Sin descripción"}
                              </p>
                            </td>

                            <td className="px-6 py-5">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                  category.is_active
                                    ? "bg-green-50 text-green-700"
                                    : "bg-amber-50 text-amber-700"
                                }`}
                              >
                                {category.is_active ? "Activa" : "Inactiva"}
                              </span>
                            </td>

                            <td className="px-6 py-5">
                              <div className="flex flex-wrap gap-2">
                                <button
                                  onClick={() => startEditCategory(category)}
                                  className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                                >
                                  Editar
                                </button>

                                <button
                                  onClick={() => toggleCategoryStatus(category)}
                                  disabled={processingId === category.id}
                                  className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                                    category.is_active
                                      ? "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                      : "bg-green-50 text-green-700 hover:bg-green-100"
                                  }`}
                                >
                                  {processingId === category.id
                                    ? "Procesando..."
                                    : category.is_active
                                      ? "Desactivar"
                                      : "Activar"}
                                </button>

                                <button
                                  onClick={() => handleDeleteCategory(category.id)}
                                  disabled={processingId === category.id}
                                  className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-100 disabled:opacity-50"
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

                  <div className="border-t border-slate-100 px-6 py-4">
                    <p className="text-xs text-slate-500">
                      Mostrando {filteredCategories.length} de {categories.length} categorías.
                    </p>
                  </div>
                </>
              )}
            </div>

            <div className="mt-6 rounded-2xl border border-blue-100 bg-blue-50 p-5">
              <h3 className="font-semibold text-blue-900">
                Información importante
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-blue-800">
                Las categorías activas pueden utilizarse al registrar productos.
                Al desactivar una categoría, dejará de aparecer entre las opciones
                disponibles para nuevas asignaciones. Los productos existentes
                conservarán su relación con ella.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
