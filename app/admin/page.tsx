
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminDashboard() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [email, setEmail] = useState("");
  const [totalQuotes, setTotalQuotes] = useState(0);
  const [pendingQuotes, setPendingQuotes] = useState(0);
  const [totalClients, setTotalClients] = useState(0);
  const [activeServices, setActiveServices] = useState(0);
  const [orderCounts, setOrderCounts] = useState<(number | null)[]>([null, null, null, null]);
  const [ordersError, setOrdersError] = useState(false);

  useEffect(() => {
    async function loadDashboard() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/admin/login");
        return;
      }

      if (session.user.id !== "1a219541-3a0e-4f77-8345-711b56f900de") {
        router.replace("/client");
        return;
      }
      setEmail(session.user.email ?? "");

      const [
        quotesResult,
        clientsResult,
        servicesResult,
        totalOrdersResult,
        pendingOrdersResult,
        inProgressOrdersResult,
        completedOrdersResult,
      ] = await Promise.all([
        supabase.from("quote_requests").select("id, status"),
        supabase.from("clients").select("id", { count: "exact", head: true }),
        supabase
          .from("services")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "in_progress"),
        supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "completed"),
      ]);

      if (quotesResult.error) {
        console.error("Error al cargar cotizaciones:", quotesResult.error);
      } else {
        const quotes = quotesResult.data ?? [];
        setTotalQuotes(quotes.length);
        setPendingQuotes(
          quotes.filter((quote) => quote.status === "pending").length
        );
      }

      if (clientsResult.error) {
        console.error("Error al cargar clientes:", clientsResult.error);
      } else {
        setTotalClients(clientsResult.count ?? 0);
      }

      if (servicesResult.error) {
        console.error("Error al cargar servicios:", servicesResult.error);
      } else {
        setActiveServices(servicesResult.count ?? 0);
      }

      const results = [totalOrdersResult, pendingOrdersResult, inProgressOrdersResult, completedOrdersResult];
      setOrderCounts(results.map((result) => result.error ? null : result.count));
      setOrdersError(results.some((result) => Boolean(result.error)));
      setLoading(false);
    }

    loadDashboard();
  }, [router]);

  async function handleLogout() {
    setLoggingOut(true);
    await supabase.auth.signOut();
    router.replace("/admin/login");
  }

  const menuGroups = [
    {
      title: "GENERAL",
      items: [
        { label: "Resumen", href: "/admin", icon: "▦" },
        { label: "Cotizaciones", href: "/admin/cotizaciones", icon: "▤" },
        { label: "Clientes", href: "/admin/clientes", icon: "♙" },
        { label: "Pedidos", href: "/admin/orders", icon: "▣" },
      ],
    },
    {
      title: "CATÁLOGO",
      items: [
        { label: "Servicios", href: "/admin/servicios", icon: "◇" },
        { label: "Productos", href: "/admin/productos", icon: "▣" },
        { label: "Categorías", href: "/admin/categorias", icon: "▤" },
      ],
    },
    {
      title: "SISTEMA",
      items: [
        { label: "Configuración", href: "/admin/configuracion", icon: "⚙" },
      ],
    },
  ];

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080F1E] px-6">
        <div className="text-center">
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-blue-400/20 border-t-blue-400" />
          <p className="text-sm font-medium text-slate-400">
            Cargando panel administrativo...
          </p>
        </div>
      </main>
    );
  }

  const stats = [
    {
      title: "Cotizaciones recibidas",
      value: totalQuotes,
      icon: "▤",
      color: "blue",
      description: "Solicitudes registradas",
    },
    {
      title: "Cotizaciones pendientes",
      value: pendingQuotes,
      icon: "◷",
      color: "amber",
      description: "Esperando atención",
    },
    {
      title: "Clientes registrados",
      value: totalClients,
      icon: "♙",
      color: "cyan",
      description: "Clientes en el sistema",
    },
    {
      title: "Servicios activos",
      value: activeServices,
      icon: "◇",
      color: "indigo",
      description: "Disponibles en la web",
    },
    { title: "Total de pedidos", value: orderCounts[0] ?? "—", icon: "▣", color: "blue", description: "Solicitudes de Nexxore Client" },
    { title: "Pedidos pendientes", value: orderCounts[1] ?? "—", icon: "◷", color: "amber", description: "Esperando confirmación" },
    { title: "En desarrollo", value: orderCounts[2] ?? "—", icon: "◇", color: "indigo", description: "Proyectos en ejecución" },
    { title: "Pedidos completados", value: orderCounts[3] ?? "—", icon: "✓", color: "green", description: "Proyectos completados" },
  ];

  const colorStyles: Record<string, string> = {
    blue: "bg-blue-500/10 text-blue-400",
    amber: "bg-amber-500/10 text-amber-400",
    cyan: "bg-cyan-500/10 text-cyan-400",
    indigo: "bg-indigo-500/10 text-indigo-400",
    green: "bg-green-500/10 text-green-600",
  };

  return (
    <main className="min-h-screen bg-slate-100 md:flex">

      {/* MENÚ LATERAL */}
      <aside className="flex w-full shrink-0 flex-col bg-[#080F1E] text-white md:sticky md:top-0 md:h-screen md:w-72">

        <div className="border-b border-white/10 px-7 py-7">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-2xl font-extrabold shadow-lg shadow-blue-950/50">
              N
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-wide">
                NEXXORE
              </h1>
              <p className="text-xs font-medium tracking-[0.18em] text-blue-300">
                SOLUTIONS
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Plataforma
            </p>
            <p className="mt-1 text-sm font-medium text-slate-300">
              Panel administrativo
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto px-4 py-7">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-3 px-4 text-[10px] font-bold tracking-[0.2em] text-slate-500">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = item.href === "/admin";

                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-4 rounded-xl px-4 py-3 text-sm font-medium transition ${
                        active
                          ? "bg-blue-600 text-white shadow-lg shadow-blue-950/40"
                          : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                      }`}
                    >
                      <span className="w-5 text-center text-lg">
                        {item.icon}
                      </span>
                      {item.label}
                      {active && (
                        <span className="ml-auto h-2 w-2 rounded-full bg-cyan-300" />
                      )}
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/10 p-5">
          <div className="mb-4 flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/15 font-bold text-blue-300">
              {email.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white">Administrador</p>
              <p className="truncate text-xs text-slate-500">{email}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="w-full rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
          >
            {loggingOut ? "Cerrando sesión..." : "↗ Cerrar sesión"}
          </button>
        </div>
      </aside>

      {/* CONTENIDO PRINCIPAL */}
      <section className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">

        <header className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
              CENTRO DE CONTROL
            </p>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Resumen general
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Bienvenido al panel administrativo de Nexxore Solutions.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
            <div className="h-2.5 w-2.5 rounded-full bg-green-500" />
            <div>
              <p className="text-xs font-semibold text-slate-800">
                Sesión activa
              </p>
              <p className="max-w-52 truncate text-xs text-slate-500">
                {email}
              </p>
            </div>
          </div>
        </header>

        {/* BIENVENIDA */}
        <div className="relative mb-9 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 via-blue-800 to-[#102B4E] p-7 shadow-xl shadow-blue-900/10 sm:p-10">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-5 -top-12 h-52 w-52 rounded-full border border-white/10" />

          <div className="relative max-w-xl">
            <p className="text-sm font-semibold text-blue-200">
              NEXXORE SOLUTIONS
            </p>
            <h3 className="mt-4 text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              Todo tu negocio, desde un solo lugar.
            </h3>
            <p className="mt-3 text-sm leading-7 text-blue-100/80">
              Administra tus operaciones, supervisa tus solicitudes y mantén
              organizada la información de tu empresa.
            </p>
          </div>
        </div>

        {/* ESTADÍSTICAS */}
        <div className="mb-10">
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-900">
              Indicadores principales
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Estado actual de tu plataforma.
            </p>
          </div>

          {ordersError && (
            <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
              No se pudieron cargar algunos indicadores de pedidos. Recarga la página para reintentar.
            </p>
          )}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {item.title}
                  </p>
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${colorStyles[item.color]}`}>
                    {item.icon}
                  </div>
                </div>

                <p className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900">
                  {item.value}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ACCESOS RÁPIDOS */}
        <div>
          <div className="mb-5">
            <h3 className="text-lg font-bold text-slate-900">
              Accesos rápidos
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Accede directamente a las herramientas administrativas.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              {
                title: "Gestionar cotizaciones",
                description: "Revisa y administra las solicitudes recibidas.",
                href: "/admin/cotizaciones",
                icon: "▤",
              },
              {
                title: "Gestionar pedidos",
                description: "Actualiza el estado, precio, progreso y entrega de los proyectos.",
                href: "/admin/orders",
                icon: "▣",
              },
              {
                title: "Administrar clientes",
                description: "Consulta y organiza tus clientes.",
                href: "/admin/clientes",
                icon: "♙",
              },
              {
                title: "Gestionar servicios",
                description: "Actualiza los servicios de tu empresa.",
                href: "/admin/servicios",
                icon: "◇",
              },
              {
                title: "Gestionar productos",
                description: "Administra los productos del catálogo.",
                href: "/admin/productos",
                icon: "▣",
              },
              {
                title: "Organizar categorías",
                description: "Clasifica tus productos y servicios.",
                href: "/admin/categorias",
                icon: "▤",
              },
              {
                title: "Configuración",
                description: "Consulta las opciones de administración.",
                href: "/admin/configuracion",
                icon: "⚙",
              },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                  {item.icon}
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-slate-800">
                    {item.title}
                  </h4>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {item.description}
                  </p>
                </div>

                <span className="text-lg text-slate-300 transition group-hover:translate-x-1 group-hover:text-blue-600">
                  →
                </span>
              </a>
            ))}
          </div>
        </div>

        <footer className="mt-12 border-t border-slate-200 pt-6">
          <p className="text-center text-xs text-slate-400">
            © 2026 Nexxore Solutions. Tu camino a la digitalización.
          </p>
        </footer>

      </section>
    </main>
  );
}
