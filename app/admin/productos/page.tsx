
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("0");
  const [imageUrl, setImageUrl] = useState("");
  const [editingProductId, setEditingProductId] = useState<number | null>(null);

  async function loadData() {
    setLoading(true);
    setErrorMessage("");

    const [productsResult, categoriesResult] = await Promise.all([
      supabase
        .from("products")
        .select("*, service_categories(name)")
        .order("created_at", { ascending: false }),

      supabase
        .from("service_categories")
        .select("id, name")
        .eq("is_active", true)
        .order("name"),
    ]);

    if (productsResult.error || categoriesResult.error) {
      console.error(productsResult.error || categoriesResult.error);
      setErrorMessage("No se pudieron cargar los datos.");
    } else {
      setProducts(productsResult.data || []);
      setCategories(categoriesResult.data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.description || ""} ${product.service_categories?.name || ""}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const activeProducts = products.filter(
    (product) => product.is_active
  ).length;

  const inactiveProducts = products.filter(
    (product) => !product.is_active
  ).length;

  function resetForm() {
    setName("");
    setDescription("");
    setCategoryId("");
    setPrice("0");
    setImageUrl("");
    setEditingProductId(null);
    setShowForm(false);
    setErrorMessage("");
  }

  function startEditProduct(product: any) {
    setEditingProductId(product.id);
    setName(product.name || "");
    setDescription(product.description || "");
    setCategoryId(
      product.category_id ? String(product.category_id) : ""
    );
    setPrice(String(product.price ?? 0));
    setImageUrl(product.image_url || "");
    setShowForm(true);
    setErrorMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSaveProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setErrorMessage("");

    const productData = {
      name: name.trim(),
      description: description.trim() || null,
      category_id: categoryId ? Number(categoryId) : null,
      price: Number(price),
      image_url: imageUrl.trim() || null,
    };

    if (
      !productData.name ||
      !Number.isFinite(productData.price) ||
      productData.price < 0
    ) {
      setErrorMessage("Introduce un nombre y un precio válido.");
      setSaving(false);
      return;
    }

    const result =
      editingProductId !== null
        ? await supabase
            .from("products")
            .update(productData)
            .eq("id", editingProductId)
        : await supabase
            .from("products")
            .insert(productData);

    if (result.error) {
      console.error(result.error);
      setErrorMessage(
        "No se pudo guardar el producto: " + result.error.message
      );
      setSaving(false);
      return;
    }

    resetForm();
    await loadData();
    setSaving(false);
  }

  async function handleDeleteProduct(id: number) {
    const confirmed = window.confirm(
      "¿Estás seguro de que deseas eliminar este producto?"
    );

    if (!confirmed) return;

    setProcessingId(id);
    setErrorMessage("");

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (error) {
      console.error(error);
      setErrorMessage(
        "No se pudo eliminar el producto: " + error.message
      );
      setProcessingId(null);
      return;
    }

    setProducts((current) =>
      current.filter((product) => product.id !== id)
    );

    setProcessingId(null);
  }

  async function toggleProductStatus(product: any) {
    setProcessingId(product.id);
    setErrorMessage("");

    const { error } = await supabase
      .from("products")
      .update({ is_active: !product.is_active })
      .eq("id", product.id);

    if (error) {
      console.error(error);
      setErrorMessage("No se pudo cambiar el estado del producto.");
      setProcessingId(null);
      return;
    }

    setProducts((current) =>
      current.map((item) =>
        item.id === product.id
          ? { ...item, is_active: !product.is_active }
          : item
      )
    );

    setProcessingId(null);
  }

  return (
    <main className="min-h-screen bg-[#F4F7FB] text-slate-900">
      <div className="flex min-h-screen">

        {/* BARRA LATERAL */}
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

              <Link href="/admin/servicios" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white">
                <span>◇</span> Servicios
              </Link>

              <Link href="/admin/productos" className="flex items-center gap-3 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-lg">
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

          {/* ENCABEZADO */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-5 md:px-9">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                Gestión administrativa
              </p>
              <h1 className="mt-1 text-xl font-bold text-slate-900 md:text-2xl">
                Productos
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
                  Gestión de productos
                </h2>
                <p className="mt-2 text-sm text-slate-500 md:text-base">
                  Administra los productos del catálogo de Nexxore Solutions.
                </p>
              </div>

              <button
                onClick={() => {
                  if (showForm) {
                    resetForm();
                  } else {
                    setErrorMessage("");
                    setEditingProductId(null);
                    setName("");
                    setDescription("");
                    setCategoryId("");
                    setPrice("0");
                    setImageUrl("");
                    setShowForm(true);
                  }
                }}
                className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                {showForm ? "Cancelar" : "+ Nuevo producto"}
              </button>
            </div>

            {/* ESTADÍSTICAS */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total de productos
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-slate-900">
                    {products.length}
                  </p>
                  <span className="rounded-xl bg-slate-100 p-3 text-xl">
                    ▣
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Productos activos
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-emerald-600">
                    {activeProducts}
                  </p>
                  <span className="rounded-xl bg-emerald-50 p-3 text-xl text-emerald-600">
                    ✓
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Productos inactivos
                </p>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-3xl font-bold text-amber-600">
                    {inactiveProducts}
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
                onSubmit={handleSaveProduct}
                className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="border-b border-slate-100 px-6 py-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                    Catálogo de productos
                  </p>
                  <h3 className="mt-1 text-xl font-bold text-slate-900">
                    {editingProductId !== null
                      ? "Editar producto"
                      : "Registrar nuevo producto"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Completa los datos del producto.
                  </p>
                </div>

                <div className="grid gap-5 p-6 md:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Nombre del producto *
                    </label>
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej. Sistema de inventario"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Categoría
                    </label>
                    <select
                      value={categoryId}
                      onChange={(e) => setCategoryId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="">Sin categoría</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Precio (RD$) *
                    </label>
                    <input
                      required
                      type="number"
                      min="0"
                      step="0.01"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      URL de imagen
                    </label>
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  {imageUrl && (
                    <div className="md:col-span-2">
                      <p className="mb-2 text-sm font-semibold text-slate-700">
                        Vista previa de imagen
                      </p>
                      <div className="flex h-40 w-40 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                        <img
                          src={imageUrl}
                          alt="Vista previa del producto"
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="md:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Descripción
                    </label>
                    <textarea
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe el producto..."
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
                      : editingProductId !== null
                      ? "Guardar cambios"
                      : "Registrar producto"}
                  </button>
                </div>
              </form>
            )}

            {/* BÚSQUEDA */}
            <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                Buscar productos
              </label>

              <input
                type="text"
                placeholder="Nombre, descripción o categoría..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
              />

              <p className="mt-3 text-sm text-slate-500">
                Mostrando{" "}
                <strong className="text-slate-800">
                  {filteredProducts.length}
                </strong>{" "}
                de{" "}
                <strong className="text-slate-800">
                  {products.length}
                </strong>{" "}
                productos
              </p>
            </div>

            {/* ERRORES */}
            {errorMessage && !showForm && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
                {errorMessage}
                <button
                  onClick={loadData}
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
                  Catálogo de productos
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Los productos activos se muestran en el catálogo público.
                </p>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-20">
                  <div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                  <p className="mt-4 text-sm text-slate-500">
                    Cargando productos...
                  </p>
                </div>
              ) : errorMessage ? (
                <div className="px-6 py-12 text-center text-sm text-red-600">
                  No se pudo mostrar el catálogo.
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="px-6 py-16 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl text-slate-400">
                    ▣
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-800">
                    {products.length === 0
                      ? "Aún no hay productos registrados"
                      : "No se encontraron productos"}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {products.length === 0
                      ? "Aquí aparecerán los productos de Nexxore Solutions."
                      : "Prueba con otro término de búsqueda."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1000px] text-left text-sm">

                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-4 font-semibold">Producto</th>
                        <th className="px-5 py-4 font-semibold">Categoría</th>
                        <th className="px-5 py-4 font-semibold">Precio</th>
                        <th className="px-5 py-4 font-semibold">Estado</th>
                        <th className="px-5 py-4 font-semibold">Acciones</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {filteredProducts.map((product) => (
                        <tr
                          key={product.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                                {product.image_url ? (
                                  <img
                                    src={product.image_url}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <span className="text-xl font-bold text-slate-400">
                                    N
                                  </span>
                                )}
                              </div>

                              <div>
                                <p className="font-semibold text-slate-900">
                                  {product.name}
                                </p>
                                <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                                  {product.description || "Sin descripción"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4 text-slate-600">
                            {product.service_categories?.name || "Sin categoría"}
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                            RD$ {Number(product.price).toLocaleString("es-DO", {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                product.is_active
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-amber-100 text-amber-700"
                              }`}
                            >
                              {product.is_active ? "Activo" : "Inactivo"}
                            </span>
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => startEditProduct(product)}
                                className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-100"
                              >
                                Editar
                              </button>

                              <button
                                disabled={processingId === product.id}
                                onClick={() => toggleProductStatus(product)}
                                className={`rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                                  product.is_active
                                    ? "bg-amber-50 text-amber-600 hover:bg-amber-100"
                                    : "bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                                }`}
                              >
                                {processingId === product.id
                                  ? "Procesando..."
                                  : product.is_active
                                  ? "Desactivar"
                                  : "Activar"}
                              </button>

                              <button
                                disabled={processingId === product.id}
                                onClick={() => handleDeleteProduct(product.id)}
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
