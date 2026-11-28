
"use client";

import { useState, useEffect, type FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import InstallButton from "./InstallButton";

export default function NexxoreClient() {
  const [activeTab, setActiveTab] = useState("inicio");
  const [products, setProducts] = useState<any[]>([]);
const [services, setServices] = useState<any[]>([]);
const [loadingCatalog, setLoadingCatalog] = useState(true);
const [catalogError, setCatalogError] = useState("");
const [catalogType, setCatalogType] = useState("todos");
const [searchTerm, setSearchTerm] = useState("");

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [register, setRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [authError, setAuthError] = useState("");
  const userId = user?.id;
  const [savedProfile, setSavedProfile] = useState<{ id: string; name: string } | null>(null);
  const displayName = userId && savedProfile?.id === userId ? savedProfile.name : "";
  const firstName = displayName.trim().split(/\s+/)[0];
  const initials = displayName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join("");
  const metadataName = typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
        setAuthLoading(false);
      }
    );
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!userId) { setSavedProfile(null); return; }
    async function loadProfile() {
      setProfileLoading(true);
      setFullName(""); setPhone(""); setBusinessName("");
      const { data, error } = await supabase.from("customer_profiles")
        .select("full_name, phone, business_name").eq("id", userId).maybeSingle();
      if (cancelled) return;
      if (error) setAuthError("No se pudo cargar el perfil: " + error.message);
      else {
        const initialName = metadataName.trim().slice(0, 100);
        if (!data && initialName) {
          const { error: createError } = await supabase.from("customer_profiles").upsert({ id: userId, full_name: initialName }, { onConflict: "id", ignoreDuplicates: true });
          if (cancelled) return;
          if (createError) setAuthError(createError.message);
        }
        setFullName(data?.full_name ?? initialName);
        if (userId) setSavedProfile({ id: userId, name: data?.full_name ?? initialName });
        setPhone(data?.phone ?? "");
        setBusinessName(data?.business_name ?? "");
      }
      setProfileLoading(false);
    }
    void loadProfile();
    return () => { cancelled = true; };
  }, [userId, metadataName]);

  async function handleAuth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthError(""); setMessage("");
    if (register && (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password))) {
      setAuthError("Usa al menos 8 caracteres, una mayúscula, una minúscula y un número.");
      return;
    }
    if (register && !fullName.trim()) { setAuthError("Escribe tu nombre."); return; }
    setBusy(true);
    try {
      if (register) {
        const { error } = await supabase.auth.signUp({
          email: email.trim(), password,
          options: { data: { full_name: fullName.trim() }, emailRedirectTo: `${window.location.origin}/auth/callback` }
        });
        if (error) throw error;
        setMessage("Revisa tu correo para confirmar tu cuenta. Después inicia sesión.");
        setRegister(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw error;
        setMessage("Sesión iniciada correctamente.");
      }
      setPassword("");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "No se pudo completar la solicitud.");
    } finally { setBusy(false); }
  }
  async function handleForgotPassword() {
  if (busy) return;

  setAuthError("");
  setMessage("");

  const cleanEmail = email.trim();

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    setAuthError("Introduce un correo electrónico válido.");
    return;
  }

  setBusy(true);

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(
      cleanEmail,
      {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      }
    );

    if (error) throw error;

    setMessage(
      "Si existe una cuenta asociada a este correo, recibirás un enlace para restablecer tu contraseña."
    );
  } catch (error) {
    setAuthError(
      error instanceof Error
        ? error.message
        : "No se pudo procesar la solicitud."
    );
  } finally {
    setBusy(false);
  }
}
async function handleResendConfirmation() {
  if (busy) return;

  setAuthError("");
  setMessage("");

  const cleanEmail = email.trim();

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    setAuthError("Introduce un correo electrónico válido.");
    return;
  }

  setBusy(true);

  try {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: cleanEmail,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) throw error;

    setMessage(
      "Si tu cuenta está pendiente de verificación, recibirás un correo de confirmación. Revisa también la carpeta de spam."
    );
  } catch (error) {
    setAuthError(
      error instanceof Error
        ? error.message
        : "No se pudo reenviar el correo. Inténtalo nuevamente."
    );
  } finally {
    setBusy(false);
  }
}
  async function saveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId || !fullName.trim()) return;
    setBusy(true); setAuthError(""); setMessage("");
    try {
      const { error } = await supabase.from("customer_profiles").upsert({
        id: userId, full_name: fullName.trim(), phone: phone.trim() || null,
        business_name: businessName.trim() || null, updated_at: new Date().toISOString()
      });
      if (error) throw error;
      setSavedProfile({ id: userId, name: fullName.trim() });
      setMessage("Perfil guardado correctamente.");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "No se pudo guardar el perfil.");
    } finally { setBusy(false); }
  }

  async function logout() {
    setBusy(true); setAuthError(""); setMessage("");
    const { error } = await supabase.auth.signOut();
    if (error) setAuthError(error.message);
    else { setSavedProfile(null); setFullName(""); setPhone(""); setBusinessName(""); setPassword(""); setRegister(false); }
    setBusy(false);
  }

  const [selectedItem, setSelectedItem] = useState<{id: number; name: string; type: string} | null>(null);
  const [orderDescription, setOrderDescription] = useState("");
  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderBusy, setOrderBusy] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [orderMessage, setOrderMessage] = useState("");
  const [refreshOrders, setRefreshOrders] = useState(0);
  const [ordersOwner, setOrdersOwner] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    setOrders([]); setOrdersOwner(null);
    if (!userId || activeTab !== "pedidos") return;
    setOrdersLoading(true); setOrderError("");
    async function load() {
      const { data, error } = await supabase.from("orders")
        .select("*, products(name), services(name)").eq("customer_id", userId)
        .order("created_at", { ascending: false });
      if (cancelled) return;
      if (error) setOrderError(error.message);
      else { setOrders(data ?? []); setOrdersOwner(userId ?? null); }
      setOrdersLoading(false);
    }
    void load();
    return () => { cancelled = true; };
  }, [userId, activeTab, refreshOrders]);

  async function submitOrder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId || !selectedItem || !orderDescription.trim() || orderBusy) return;
    setOrderBusy(true); setOrderError(""); setOrderMessage("");
    try {
      const { error } = await supabase.from("orders").insert({
        customer_id: userId,
        product_id: selectedItem.type === "producto" ? selectedItem.id : null,
        service_id: selectedItem.type === "servicio" ? selectedItem.id : null,
        description: orderDescription.trim()
      });
      if (error) throw error;
      setSelectedItem(null); setOrderDescription("");
      setOrderMessage("Solicitud enviada correctamente.");
      setRefreshOrders(v => v + 1); setActiveTab("pedidos");
    } catch (error) {
      setOrderError(error instanceof Error ? error.message : String((error as {message?: string})?.message ?? "No se pudo enviar el pedido."));
    } finally { setOrderBusy(false); }
  }
  const orderStatuses: Record<string, string> = {pending:"Pendiente", confirmed:"Confirmado", in_progress:"En desarrollo", testing:"En pruebas", completed:"Entregado", cancelled:"Cancelado"};

  const inputClass = "w-full rounded-xl border border-white/10 bg-[#060d1f] px-4 py-3 text-white outline-none focus:border-blue-500";

useEffect(() => {
  async function loadCatalog() {
    setLoadingCatalog(true);
    setCatalogError("");

    const [productsResult, servicesResult] =
      await Promise.all([
        supabase.from("products").select("*").eq("is_active", true),
        supabase.from("services").select("*").eq("is_active", true),
      ]);

    if (productsResult.error || servicesResult.error) {
      setCatalogError("No se pudo cargar el catálogo.");
      setLoadingCatalog(false);
      return;
    }

    setProducts(productsResult.data ?? []);
    setServices(servicesResult.data ?? []);
    setLoadingCatalog(false);
  }

  loadCatalog();
}, []);
const catalogItems = [
  ...products.map((product) => ({
    ...product,
    type: "producto",
  })),
  ...services.map((service) => ({
    ...service,
    type: "servicio",
  })),
];

const filteredCatalog = catalogItems.filter((item) => {
  const search = searchTerm.toLowerCase().trim();

  const matchesSearch =
    (item.name ?? "").toLowerCase().includes(search) ||
    (item.description ?? "").toLowerCase().includes(search);

  const matchesType =
    catalogType === "todos" ||
    item.type === catalogType;

  return matchesSearch && matchesType;
});
  const navigation = [
    { id: "inicio", label: "Inicio", icon: "⌂" },
    { id: "catalogo", label: "Catálogo", icon: "▦" },
    { id: "pedidos", label: "Pedidos", icon: "▤" },
    { id: "perfil", label: "Perfil", icon: "◎" },
  ];

  const quickActions = [
    {
      id: "catalogo",
      title: "Catálogo",
      description: "Explora nuestras soluciones",
      icon: "▦",
    },
    {
      id: "pedidos",
      title: "Mis pedidos",
      description: "Consulta tus proyectos",
      icon: "▤",
    },
    {
      id: "cotizaciones",
      title: "Cotizaciones",
      description: "Solicita una solución",
      icon: "✦",
    },
    {
      id: "perfil",
      title: "Mi perfil",
      description: "Administra tu cuenta",
      icon: "◎",
    },
  ];

  return (
    <main className="min-h-dvh bg-[#060d1f] pb-28 text-white">

      {/* ENCABEZADO */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#060d1f]/95 px-6 py-5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-2xl font-bold shadow-lg shadow-blue-600/30">
              N
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight">
                Nexxore <span className="text-blue-400">Client</span>
              </h1>

              <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">
                Nexxore Solutions
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-3">
          {displayName && <span className="hidden max-w-40 truncate text-sm font-semibold sm:block">{displayName}</span>}
          <button
            onClick={() => setActiveTab("perfil")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-blue-500/30 bg-blue-500/10 text-xl text-blue-400"
            aria-label="Mi perfil"
          >
            {initials || "◎"}
          </button>
          </div>

        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-8">

        {/* INICIO */}
        {activeTab === "inicio" && (
          <div className="space-y-8">

            <section>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
                Tu espacio digital
              </p>

              <h2 className="text-3xl font-bold">
                {firstName ? `¡Hola, ${firstName}!` : "¡Bienvenido a Nexxore!"}
              </h2>

              <p className="mt-2 text-sm text-slate-400">
                Tu camino a la digitalización.
              </p>
            </section>

            {/* TARJETA PRINCIPAL */}
            <section className="relative overflow-hidden rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-700 via-blue-900 to-[#101c40] p-7 shadow-xl">

              <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-400/20 blur-3xl" />

              <div className="relative">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-blue-100">
                  Innovación con propósito
                </span>

                <h3 className="mt-5 max-w-md text-3xl font-bold leading-tight">
                  Tu próximo proyecto comienza aquí.
                </h3>

                <p className="mt-3 max-w-md text-sm leading-relaxed text-blue-100">
                  Descubre soluciones tecnológicas diseñadas para impulsar el crecimiento de tu negocio.
                </p>

                <button
                  onClick={() => setActiveTab("catalogo")}
                  className="mt-6 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-700 transition hover:bg-blue-50"
                >
                  Explorar catálogo →
                </button>
              </div>

            </section>

            {/* ACCESOS RAPIDOS */}
            <section>
              <h3 className="mb-4 text-lg font-bold">
                Accesos rápidos
              </h3>

              <div className="grid grid-cols-2 gap-4">

                {quickActions.map((action) => (
                  <button
                    key={action.id}
                    onClick={() => setActiveTab(action.id)}
                    className="rounded-2xl border border-white/10 bg-[#101b30] p-5 text-left transition hover:border-blue-500/50 hover:bg-[#14243d]"
                  >

                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-2xl text-blue-400">
                      {action.icon}
                    </div>

                    <h4 className="text-sm font-bold">
                      {action.title}
                    </h4>

                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {action.description}
                    </p>

                  </button>
                ))}

              </div>
            </section>

            {/* INFORMACION */}
            <section className="rounded-2xl border border-white/10 bg-[#101b30] p-5">

              <h3 className="font-bold">
                Tecnología que impulsa tu negocio
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Desarrollamos soluciones digitales personalizadas para ayudarte a optimizar tus procesos y alcanzar nuevas oportunidades.
              </p>

              <a
                href="/"
                className="mt-4 inline-block text-sm font-semibold text-blue-400"
              >
                Conocer Nexxore Solutions →
              </a>

            </section>

          </div>
        )}

       
{/* CATALOGO */}
{activeTab === "catalogo" && (
  <section className="space-y-6">

    <div>
      <p className="mb-2 text-xs font-bold uppercase tracking-widest text-blue-400">
        Nexxore Marketplace
      </p>

      <h2 className="text-3xl font-bold">
        Catálogo
      </h2>

      <p className="mt-2 text-sm text-slate-400">
        Encuentra la solución ideal para tu negocio.
      </p>
    </div>

    {/* BUSCADOR */}
    <div className="relative">
      <span className="absolute left-4 top-3.5 text-xl text-slate-400">
        ⌕
      </span>

      <input
        type="text"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        placeholder="Buscar productos o servicios..."
        className="w-full rounded-2xl border border-white/10 bg-[#101b30] py-4 pl-12 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
      />
    </div>

    {/* FILTROS */}
    <div className="flex gap-2 overflow-x-auto">

      {[
        { id: "todos", label: "Todos" },
        { id: "producto", label: "Productos" },
        { id: "servicio", label: "Servicios" },
      ].map((filter) => (
        <button
          key={filter.id}
          onClick={() => setCatalogType(filter.id)}
          className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ${
            catalogType === filter.id
              ? "bg-blue-600 text-white"
              : "border border-white/10 bg-[#101b30] text-slate-400"
          }`}
        >
          {filter.label}
        </button>
      ))}

    </div>

    {/* CARGANDO */}
    {loadingCatalog && (
      <div className="rounded-2xl border border-white/10 bg-[#101b30] p-10 text-center">
        <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />

        <p className="text-sm text-slate-400">
          Cargando catálogo...
        </p>
      </div>
    )}

    {/* ERROR */}
    {catalogError && (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
        {catalogError}
      </div>
    )}

    {/* RESULTADOS */}
    {!loadingCatalog && !catalogError && (
      <>
        <p className="text-xs text-slate-400">
          {filteredCatalog.length} soluciones disponibles
        </p>

        {filteredCatalog.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-[#101b30] p-10 text-center">
            <p className="text-3xl text-blue-400">
              ⌕
            </p>

            <h3 className="mt-3 font-bold">
              No encontramos resultados
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Intenta realizar otra búsqueda.
            </p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {filteredCatalog.map((item) => (
            <article
              key={`${item.type}-${item.id}`}
              className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#101b30] transition hover:border-blue-500/50"
            >

              {/* IMAGEN */}
              <div className="relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br from-[#172d50] to-[#091427]">

                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-5xl text-blue-400">
                    {item.type === "producto" ? "▦" : "✦"}
                  </span>
                )}

                <span className="absolute left-3 top-3 rounded-full bg-[#060d1f]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-300">
                  {item.type}
                </span>

              </div>

              {/* INFORMACION */}
              <div className="flex flex-1 flex-col p-5">

                <h3 className="text-lg font-bold">
                  {item.name}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400">
                  {item.description ||
                    "Solución tecnológica de Nexxore Solutions."}
                </p>

                <div className="mt-5 border-t border-white/10 pt-4">

                  <p className="text-xs text-slate-500">
                    Precio
                  </p>

                  <p className="mt-1 text-xl font-bold text-blue-400">
                    {Number(item.price) > 0
                      ? `RD$${Number(item.price).toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}`
                      : "Solicitar cotización"}
                  </p>

                </div>

                <button
                  onClick={() => { setSelectedItem(item); setOrderDescription(""); setOrderError(""); setOrderMessage(""); setActiveTab(user ? "solicitud" : "perfil"); }}
                  className="mt-5 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
                >
                  Solicitar pedido →
                </button>

              </div>

            </article>
          ))}

        </div>
      </>
    )}

  </section>
)}

        {/* SOLICITUD */}
        {activeTab === "solicitud" && selectedItem && (
          <section className="space-y-5">
            <button onClick={() => setActiveTab("catalogo")} className="text-blue-400">← Volver al catálogo</button>
            <h2 className="text-3xl font-bold">Solicitar pedido</h2>
            <form onSubmit={submitOrder} className="space-y-4 rounded-2xl border border-white/10 bg-[#101b30] p-5">
              <h3 className="text-xl font-bold">{selectedItem.name}</h3>
              <label htmlFor="order-description" className="block text-sm">Describe lo que necesitas</label>
              <textarea id="order-description" required maxLength={3000} rows={5} value={orderDescription} onChange={e => setOrderDescription(e.target.value)} className={inputClass}/>
              <p className="text-sm text-slate-400">El precio final y la entrega serán confirmados por nuestro equipo.</p>
              {orderError && <p className="text-red-400">{orderError}</p>}
              {user ? <button disabled={orderBusy} className="w-full rounded-xl bg-blue-600 p-3 font-bold disabled:opacity-50">{orderBusy ? "Enviando..." : "Enviar solicitud"}</button> : <button type="button" onClick={() => setActiveTab("perfil")} className="text-blue-400">Iniciar sesión</button>}
            </form>
          </section>
        )}
        {/* PEDIDOS */}
        {activeTab === "pedidos" && (
          <section className="space-y-5">
            <h2 className="text-3xl font-bold">Mis pedidos</h2>
            <p className="text-sm text-slate-400">Consulta el progreso de tus proyectos.</p>
            {authLoading ? <p>Cargando sesión...</p> : !user ? <button onClick={() => setActiveTab("perfil")} className="rounded-xl bg-blue-600 p-3">Iniciar sesión para ver mis pedidos</button> : <>
              <button onClick={() => setRefreshOrders(v => v + 1)} className="text-sm font-bold text-blue-400">Actualizar pedidos ↻</button>
              {orderMessage && <p className="text-green-400">{orderMessage}</p>}
              {orderError && <p className="text-red-400">{orderError}</p>}
              {ordersLoading ? <p>Cargando pedidos...</p> : !orderError && ordersOwner === userId && orders.length === 0 ? <p className="text-slate-400">Todavía no tienes pedidos.</p> : null}
              {ordersOwner === userId && orders.map(order => (
                <article key={order.id} className="space-y-4 rounded-2xl border border-white/10 bg-[#101b30] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs text-blue-400">PEDIDO #{order.id}</span><span className="rounded-full bg-blue-500/10 px-3 py-1 text-sm text-blue-300">{orderStatuses[order.status] ?? order.status}</span></div>
                  <h3 className="text-xl font-bold">{order.products?.name ?? order.services?.name ?? "Proyecto solicitado"}</h3>
                  <p className="whitespace-pre-wrap text-sm text-slate-400">{order.description}</p>
                  <div className="flex justify-between text-sm"><span>Progreso</span><strong>{order.progress}%</strong></div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-700"><div className="h-full rounded-full bg-blue-500" style={{width: `${order.progress}%`}}/></div>
                  <div className="grid grid-cols-2 gap-3 text-sm"><div><p className="text-slate-400">Precio acordado</p><strong>{order.total_price == null ? "Por confirmar" : `RD$${Number(order.total_price).toFixed(2)}`}</strong></div><div><p className="text-slate-400">Entrega estimada</p><strong>{order.estimated_delivery ?? "Por confirmar"}</strong></div></div>
                </article>
              ))}
            </>}
          </section>
        )}

        {/* COTIZACIONES */}
        {activeTab === "cotizaciones" && (
          <section>
            <h2 className="text-3xl font-bold">
              Cotizaciones
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Cuéntanos sobre tu próximo proyecto.
            </p>

            <a
              href="/#cotizacion"
              className="mt-6 block rounded-xl bg-blue-600 px-6 py-4 text-center font-semibold"
            >
              Solicitar cotización →
            </a>
          </section>
        )}

        {/* PERFIL */}
        {activeTab === "perfil" && (
          <section className="mx-auto max-w-lg">
            <h2 className="text-3xl font-bold">Mi perfil</h2>
            <div className="mt-6 rounded-2xl border border-white/10 bg-[#101b30] p-6">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blue-500/10 text-3xl font-bold text-blue-400">{initials || "◎"}</div>
              {authLoading ? <p>Cargando sesión...</p> : !user ? (
                <form onSubmit={handleAuth} className="space-y-4">
                  <h3 className="text-center text-xl font-bold">{register ? "Crear cuenta" : "Iniciar sesión"}</h3>
                  {register && <label className="block text-sm">Nombre completo<input className={inputClass} value={fullName} onChange={e => setFullName(e.target.value)} required maxLength={100} autoComplete="name" /></label>}
                  <label className="block text-sm">Correo electrónico<input className={inputClass} type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" /></label>
                  <label className="block text-sm">Contraseña<input className={inputClass} type="password" value={password} onChange={e => setPassword(e.target.value)} required autoComplete={register ? "new-password" : "current-password"} /></label>
                  {register && <p className="text-xs text-slate-400">Mínimo 8 caracteres, mayúsculas, minúsculas y números.</p>}
                  <button disabled={busy} className="w-full rounded-xl bg-blue-600 p-3 font-bold disabled:opacity-50">{busy ? "Procesando..." : register ? "Registrarme" : "Acceder"}</button>
                  <button type="button" disabled={busy} onClick={() => { setRegister(!register); setAuthError(""); setMessage(""); setPassword(""); }} className="w-full text-sm text-blue-400">{register ? "Ya tengo una cuenta" : "Crear una cuenta"}</button>
                                    {!register && (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleResendConfirmation}
                        className="w-full rounded-xl border border-blue-500/30 px-4 py-3 text-sm font-semibold text-blue-400 transition hover:bg-blue-500/10 disabled:opacity-50"
                      >
                        Reenviar correo de confirmación
                      </button>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleForgotPassword}
                        className="w-full text-sm font-semibold text-blue-400 transition hover:text-blue-300 disabled:opacity-50"
                      >
                        ¿Olvidaste tu contraseña?
                      </button>
                    </>
                  )}
                
                </form>
              ) : (
                <div className="space-y-4">
                  <h3 className="text-center text-xl font-bold">{displayName || "Bienvenido"}</h3>
                  <p className="text-center text-sm text-slate-400">{user.email}</p>
                  {profileLoading ? <p>Cargando perfil...</p> : <form onSubmit={saveProfile} className="space-y-4">
                    <label className="block text-sm">Nombre completo<input className={inputClass} value={fullName} onChange={e => setFullName(e.target.value)} required maxLength={100} /></label>
                    <label className="block text-sm">Teléfono<input className={inputClass} type="tel" value={phone} onChange={e => setPhone(e.target.value)} maxLength={40} /></label>
                    <label className="block text-sm">Empresa<input className={inputClass} value={businessName} onChange={e => setBusinessName(e.target.value)} maxLength={150} /></label>
                    <button disabled={busy} className="w-full rounded-xl bg-blue-600 p-3 font-bold disabled:opacity-50">Guardar perfil</button>
                  </form>}
                  <button onClick={() => setActiveTab("pedidos")} className="w-full rounded-xl border border-blue-500/30 p-3 text-blue-400">Mis pedidos</button>
                  <button disabled={busy} onClick={logout} className="w-full rounded-xl border border-red-500/30 p-3 text-red-400">Cerrar sesión</button>
                </div>
              )}
              {authError && <p role="alert" className="mt-4 rounded-xl bg-red-500/10 p-3 text-sm text-red-400">{authError}</p>}
              {message && <p role="status" className="mt-4 rounded-xl bg-green-500/10 p-3 text-sm text-green-400">{message}</p>}
            </div>
          </section>
        )}

      </div>

      {/* NAVEGACION INFERIOR */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-[#0a1428]/95 px-4 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl">

        <div className="mx-auto flex max-w-5xl items-center justify-around">

          {navigation.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex min-w-16 flex-col items-center gap-1 px-3 py-4 transition ${
                activeTab === item.id
                  ? "text-blue-400"
                  : "text-slate-500"
              }`}
            >

              <span className="text-2xl">
                {item.icon}
              </span>

              <span className="text-[11px] font-medium">
                {item.label}
              </span>

              {activeTab === item.id && (
                <span className="h-1 w-5 rounded-full bg-blue-400" />
              )}

            </button>
          ))}

        </div>

      </nav>

    </main>
  );
}
