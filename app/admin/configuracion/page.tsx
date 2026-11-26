
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AdminConfiguracion() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  const [company, setCompany] = useState({
    name: "Nexxore Solutions",
    slogan: "Tu camino a la digitalización",
    email: "contacto@nexxoresolutions.com",
    phone: "+1 (809) 773-0177",
    location: "República Dominicana",
    website: "",
    description: "",
  });

  useEffect(() => {
    async function loadSettings() {
      const { data, error } = await supabase
        .from("company_settings")
        .select("*")
        .eq("id", 1)
        .maybeSingle();

      if (error) {
        setMessage("No se pudieron cargar los datos de configuración.");
        setMessageType("error");
      } else if (data) {
        setCompany({
          name: data.name || "",
          slogan: data.slogan || "",
          email: data.email || "",
          phone: data.phone || "",
          location: data.location || "",
          website: data.website || "",
          description: data.description || "",
        });
      }

      setLoading(false);
    }

    loadSettings();
  }, []);

  function updateField(field: keyof typeof company, value: string) {
    setCompany((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase
      .from("company_settings")
      .upsert(
        {
          id: 1,
          ...company,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      setMessage("No se pudieron guardar los cambios.");
      setMessageType("error");
    } else {
      setMessage("Configuración guardada correctamente.");
      setMessageType("success");
    }

    setSaving(false);
  }

  return (
    <main className="min-h-screen bg-slate-100 text-slate-900">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 flex-col bg-[#080F1E] p-6 text-white lg:flex">
          <Link href="/admin" className="mb-10">
            <h2 className="text-2xl font-bold">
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
            <Link href="/admin/categorias" className="block rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10">
              Categorías
            </Link>
            <Link href="/admin/configuracion" className="block rounded-xl bg-blue-500/15 px-4 py-3 text-sm font-semibold text-blue-300">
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
          <header className="border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">
              Administración
            </p>
            <h1 className="mt-1 text-2xl font-bold">
              Configuración
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Administra la información general de Nexxore Solutions.
            </p>
          </header>

          <div className="p-5 sm:p-8">
            {loading ? (
              <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                <p className="mt-4 text-sm text-slate-500">
                  Cargando configuración...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSave} className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-6">
                    <h2 className="text-lg font-bold">
                      Información de la empresa
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Estos son los datos generales de tu empresa.
                    </p>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Nombre de la empresa
                      </label>
                      <input
                        required
                        value={company.name}
                        onChange={(e) => updateField("name", e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Eslogan
                      </label>
                      <input
                        value={company.slogan}
                        onChange={(e) => updateField("slogan", e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Correo electrónico
                      </label>
                      <input
                        type="email"
                        value={company.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Teléfono / WhatsApp
                      </label>
                      <input
                        value={company.phone}
                        onChange={(e) => updateField("phone", e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Ubicación
                      </label>
                      <input
                        value={company.location}
                        onChange={(e) => updateField("location", e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold">
                        Sitio web
                      </label>
                      <input
                        value={company.website}
                        onChange={(e) => updateField("website", e.target.value)}
                        placeholder="https://..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-semibold">
                        Descripción de la empresa
                      </label>
                      <textarea
                        rows={4}
                        value={company.description}
                        onChange={(e) => updateField("description", e.target.value)}
                        placeholder="Describe brevemente Nexxore Solutions..."
                        className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                {message && (
                  <div className={`rounded-xl border px-4 py-3 text-sm ${
                    messageType === "success"
                      ? "border-green-200 bg-green-50 text-green-700"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}>
                    {message}
                  </div>
                )}

                <div className="flex flex-wrap justify-end gap-3">
                  <Link
                    href="/admin"
                    className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Volver
                  </Link>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-blue-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving ? "Guardando..." : "Guardar configuración"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
