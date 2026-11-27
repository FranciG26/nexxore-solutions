"use client";
import Image from "next/image";
import { useState, useEffect,useRef } from "react";
import { supabase } from "@/lib/supabase";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}
export default function Home() {
  const [language, setLanguage] = useState<"es" | "en">("es");
  const [menuOpen, setMenuOpen] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");

const turnstileRef = useRef<HTMLDivElement>(null);

const turnstileWidgetId = useRef<string | null>(null);

useEffect(() => {
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  if (!siteKey) {
    console.error("Falta configurar la Site Key de Turnstile.");
    return;
  }

  let cancelled = false;

  const renderWidget = () => {
    if (
      cancelled ||
      !turnstileRef.current ||
      !window.turnstile
    ) {
      return;
    }

    turnstileWidgetId.current = window.turnstile.render(
      turnstileRef.current,
      {
        sitekey: siteKey,

        callback: (token) => {
          setTurnstileToken(token);
        },

        "expired-callback": () => {
          setTurnstileToken("");
        },

        "error-callback": () => {
          setTurnstileToken("");
        },
      }
    );
  };

  const scriptUrl =
    "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

  let script = document.querySelector<HTMLScriptElement>(
    `script[src="${scriptUrl}"]`
  );

  if (!script) {
    script = document.createElement("script");
    script.src = scriptUrl;
    script.async = true;
    script.defer = true;
  }

  script.addEventListener("load", renderWidget);

  if (window.turnstile) {
    renderWidget();
  } else if (!script.isConnected) {
    document.head.appendChild(script);
  }

  return () => {
    cancelled = true;
    script?.removeEventListener("load", renderWidget);

    if (turnstileWidgetId.current && window.turnstile) {
      window.turnstile.remove(turnstileWidgetId.current);
      turnstileWidgetId.current = null;
    }
  };
}, []);


  const content = {
    es: {
      nav: ["Inicio", "Nosotros", "Servicios","Catálogo", "Contacto", "Nexxore Client"],
      label: "SOLUCIONES TECNOLÓGICAS PARA EMPRESAS",
      title: "Tu negocio. Nuestra tecnología. Nuevas posibilidades.",
      description:
        "Desarrollamos soluciones digitales que ayudan a las empresas a optimizar sus procesos, crecer y aprovechar la tecnología.",
      explore: "Explorar servicios",
      contact: "Contáctanos",
      servicesTitle: "Soluciones para impulsar tu negocio",
      servicesDescription:
        "Tecnología adaptada a las necesidades de tu empresa.",
      services: [
        ["Desarrollo de software", "Creamos herramientas digitales adaptadas a tus necesidades."],
        ["Desarrollo web", "Diseñamos páginas web profesionales para tu negocio."],
        ["Automatización", "Simplificamos procesos y tareas empresariales."],
        ["Soporte técnico", "Te ayudamos con la configuración y asistencia tecnológica."],
      ],
      clientTitle: "¿Ya eres cliente de Nexxore?",
      clientDescription:
        "Consulta tus pedidos y proyectos desde Nexxore Client.",
      clientButton: "Área de clientes",
      footer: "Tu camino a la digitalización.",
      quoteTitle: "Solicita una cotización",
quoteSubtitle: "Hablemos de tu proyecto",
quoteDescription:
  "Cuéntanos qué necesita tu negocio y prepararemos una propuesta tecnológica adaptada a tus objetivos.",
quoteName: "Nombre completo",
quoteEmail: "Correo electrónico",
quoteBusiness: "Empresa o negocio",
quoteService: "Servicio que necesitas",
quoteServicePlaceholder: "Selecciona una solución",
quoteBudget: "Presupuesto aproximado",
quoteBudgetPlaceholder: "Selecciona tu presupuesto",
quoteProject: "Describe tu proyecto",
quoteProjectPlaceholder:
  "Cuéntanos qué necesitas y qué problema deseas resolver...",
quoteSubmit: "Enviar solicitud de cotización",
quotePrivacy: "Tus datos serán utilizados para gestionar tu solicitud.",
    },
    en: {
      nav: ["Home", "About", "Services","Catalog", "Contact", "Nexxore Client"],
      label: "TECHNOLOGY SOLUTIONS FOR BUSINESSES",
      title: "Your business. Our technology. New possibilities.",
      description:
        "We develop digital solutions that help businesses optimize their processes, grow and make the most of technology.",
      explore: "Explore services",
      contact: "Contact us",
      servicesTitle: "Solutions to move your business forward",
      servicesDescription:
        "Technology tailored to your business needs.",
      services: [
        ["Software development", "We create digital tools tailored to your needs."],
        ["Web development", "We design professional websites for your business."],
        ["Automation", "We simplify business processes and tasks."],
        ["Technical support", "We help with configuration and technical assistance."],
      ],
      clientTitle: "Already a Nexxore client?",
      clientDescription:
        "Track your orders and projects through Nexxore Client.",
      clientButton: "Client area",
      footer: "Your path to digitalization.",
      quoteTitle: "Request a Quote",
quoteSubtitle: "Let's Talk About Your Project",
quoteDescription:
  "Tell us what your business needs, and we'll prepare a technology proposal tailored to your goals.",
quoteName: "Full Name",
quoteEmail: "Email Address",
quoteBusiness: "Business Name",
quoteService: "Service Needed",
quoteServicePlaceholder: "Select a solution",
quoteBudget: "Estimated Budget",
quoteBudgetPlaceholder: "Select your budget",
quoteProject: "Describe Your Project",
quoteProjectPlaceholder:
  "Tell us what you need and what problem you want to solve...",
quoteSubmit: "Submit Quote Request",
quotePrivacy: "Your information will be used to manage your request.",
    },
  };
  const t = content[language];
  const[quoteMessage, setQuoteMessage] = useState("");
 const [publicProducts, setPublicProducts] = useState<any[]>([]);
const [publicServices, setPublicServices] = useState<any[]>([]);
const [catalogLoading, setCatalogLoading] = useState(true);
const [companySettings, setCompanySettings] = useState({
  name: "Nexxore Solutions",
  slogan: "Tu camino a la digitalización",
  email: "contacto@nexxoresolutions.com",
  phone: "+1 (809) 773-0177",
  location: "República Dominicana",
  website: "",
  description: "",
});

useEffect(() => {
  async function loadCatalog() {
    const [productsResult, servicesResult] = await Promise.all([
      supabase
        .from("products")
        .select("id, name, description, price, image_url, service_categories(name)")
        .eq("is_active", true)
        .order("created_at", { ascending: false }),

      supabase
        .from("services")
        .select("id, name, description, category, price")
        .eq("is_active", true)
        .order("created_at", { ascending: false }),
    ]);

    if (productsResult.error) {
      console.error("Error cargando productos:", productsResult.error);
    } else {
      setPublicProducts(productsResult.data || []);
    }

    if (servicesResult.error) {
      console.error("Error cargando servicios:", servicesResult.error);
    } else {
      setPublicServices(servicesResult.data || []);
    }

    setCatalogLoading(false);
  }

  loadCatalog();
}, []);
useEffect(() => {
  async function loadCompanySettings() {
    const { data, error } = await supabase
      .from("company_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error) {
      console.error("Error cargando configuración:", error);
      return;
    }

    if (data) {
      setCompanySettings({
        name: data.name || "Nexxore Solutions",
        slogan: data.slogan || "Tu camino a la digitalización",
        email: data.email || "contacto@nexxoresolutions.com",
        phone: data.phone || "+1 (809) 773-0177",
        location: data.location || "República Dominicana",
        website: data.website || "",
        description: data.description || "",
      });
    }
  }

  loadCompanySettings();
}, []);
const handleQuoteSubmit = async (
  e: React.FormEvent<HTMLFormElement>
) => {
  e.preventDefault();

  const form = e.currentTarget;
  const formData = new FormData(form);

  const quoteData = {
    full_name: String(formData.get("full_name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim(),
    business_name:
      String(formData.get("business_name") ?? "").trim() || null,
    service: String(formData.get("service") ?? ""),
    budget: String(formData.get("budget") ?? "").trim() || null,
    project_description: String(
      formData.get("project_description") ?? ""
    ).trim(),
  };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (
    !quoteData.full_name ||
    !quoteData.email ||
    !quoteData.service ||
    !quoteData.project_description
  ) {
    setQuoteMessage(
      language === "es"
        ? "Completa todos los campos obligatorios."
        : "Please complete all required fields."
    );
    return;
  }

  if (!emailRegex.test(quoteData.email)) {
    setQuoteMessage(
      language === "es"
        ? "Introduce un correo electrónico válido."
        : "Please enter a valid email address."
    );
    return;
  }

  if (
    quoteData.full_name.length > 100 ||
    quoteData.email.length > 254 ||
    (quoteData.business_name?.length ?? 0) > 150 ||
    quoteData.project_description.length > 3000
  ) {
    setQuoteMessage(
      language === "es"
        ? "Algunos campos superan la longitud permitida."
        : "Some fields exceed the allowed length."
    );
    return;
  }



if (!turnstileToken) {
  setQuoteMessage(
    language === "es"
      ? "Completa la verificación de seguridad."
      : "Please complete the security verification."
  );
  return;
}

const response = await fetch("/api/quote", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    ...quoteData,
    turnstileToken,
  }),
});


const result = await response.json();

if (!response.ok) {
  setQuoteMessage(
    language === "es"
      ? result.error || "No se pudo enviar la solicitud."
      : "Could not submit your request."
  );
  return;
}


  setQuoteMessage(
    language === "es"
      ? "¡Tu solicitud se ha enviado correctamente!"
      : "Your request has been submitted successfully!"
  );

    form.reset();

  setTurnstileToken("");

  if (window.turnstile && turnstileWidgetId.current) {
    window.turnstile.reset(turnstileWidgetId.current);
  }
};

  return (
    <main className="min-h-screen bg-white text-slate-900">
<header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 shadow-sm shadow-slate-900/5 backdrop-blur-xl">
  <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 md:px-6">

    {/* Logo */}
    <a
      href="#"
      className="flex shrink-0 items-center"
      onClick={() => setMenuOpen(false)}
    >
      <Image
        src="/images/Logo.jpg"
        alt="Nexxore Solutions - Tu camino a la digitalización"
        width={600}
        height={198}
        priority
        className="h-auto w-[165px] object-contain sm:w-[190px] md:w-[210px]"
      />
    </a>

    {/* Navegación escritorio */}
    <nav className="hidden items-center gap-4 xl:gap-6 xl:flex">
      {t.nav.map((item, index) => (
        <a
          key={item}
          href={["#", "#about", "#services", "#catalogo", "#contact", "/client"][index]}
          className="relative text-sm font-semibold text-slate-600 transition duration-200 hover:text-blue-600"
        >
          {item}
        </a>
      ))}
    </nav>

    {/* Controles */}
    <div className="flex shrink-0 items-center gap-2 sm:gap-3">

      {/* Idiomas */}
      <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-1">
        <button
          type="button"
          onClick={() => setLanguage("es")}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            language === "es"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-500 hover:text-blue-600"
          }`}
        >
          ES
        </button>

        <button
          type="button"
          onClick={() => setLanguage("en")}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
            language === "en"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-slate-500 hover:text-blue-600"
          }`}
        >
          EN
        </button>
      </div>

      {/* Botón de cotización escritorio */}
      <a
        href="#cotizacion"
        className="hidden rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700 xl:inline-flex"
      >
        {language === "es" ? "Solicitar cotización" : "Get a quote"}
      </a>

      {/* Botón hamburguesa móvil y tablet */}
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={
          menuOpen
            ? language === "es" ? "Cerrar menú" : "Close menu"
            : language === "es" ? "Abrir menú" : "Open menu"
        }
        aria-expanded={menuOpen}
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 xl:hidden"
      >
        {menuOpen ? (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        )}
      </button>
    </div>
  </div>

  {/* Menú móvil */}
  {menuOpen && (
    <nav className="border-t border-slate-200 bg-white/95 px-6 py-5 shadow-xl shadow-slate-900/5 backdrop-blur-xl xl:hidden">
      <div className="mx-auto flex max-w-7xl flex-col gap-2">

        {t.nav.map((item, index) => (
          <a
            key={item}
            href={["#", "#about", "#services", "#catalogo", "#contact", "/client"][index]}
            onClick={() => setMenuOpen(false)}
            className="rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-blue-50 hover:text-blue-600"
          >
            {item}
          </a>
        ))}

        <a
          href="#cotizacion"
          onClick={() => setMenuOpen(false)}
          className="mt-2 rounded-xl bg-blue-600 px-5 py-3.5 text-center text-sm font-bold text-white transition hover:bg-blue-700"
        >
          {language === "es" ? "Solicitar cotización" : "Get a quote"}
        </a>
      </div>
    </nav>
  )}
</header>

     
<section className="relative isolate overflow-hidden bg-[#080F1E] text-white">

  {/* Fondos decorativos */}
  <div className="absolute -right-40 -top-40 h-[550px] w-[550px] rounded-full bg-blue-600/20 blur-[120px]" />
  <div className="absolute -bottom-48 -left-40 h-[450px] w-[450px] rounded-full bg-cyan-500/10 blur-[110px]" />

  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.025)_1px,transparent_1px)] bg-[size:55px_55px]" />

  <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 py-28 md:py-36 lg:grid-cols-2">

    {/* Contenido principal */}
    <div>
      <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2">
        <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee]" />
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
          {t.label}
        </span>
      </div>

      <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-tight md:text-6xl lg:text-7xl">
        {t.title}
      </h1>

      <p className="mt-8 max-w-xl text-base leading-8 text-slate-300 md:text-lg">
        {t.description}
      </p>

      <p className="mt-6 text-sm font-semibold tracking-wide text-cyan-400">
       {companySettings.name} — {companySettings.slogan}.
      </p>

      {/* Botones */}
      <div className="mt-10 flex flex-wrap gap-4">
        <a
          href="#services"
          className="group inline-flex items-center gap-3 rounded-xl bg-blue-600 px-7 py-4 font-bold text-white shadow-xl shadow-blue-950/40 transition duration-300 hover:-translate-y-1 hover:bg-blue-500"
        >
          {t.explore}
          <span className="transition-transform group-hover:translate-x-1">→</span>
        </a>

        <a
          href="#cotizacion"
          className="rounded-xl border border-white/20 bg-white/5 px-7 py-4 font-bold text-white backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-blue-400 hover:bg-white/10"
        >
          {t.contact}
        </a>
      </div>

      {/* Beneficios */}
      <div className="mt-14 flex flex-wrap gap-x-8 gap-y-4 border-t border-white/10 pt-8">
        <div>
          <p className="text-sm font-bold text-white">
            {language === "es" ? "Soluciones a medida" : "Tailored solutions"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {language === "es" ? "Adaptadas a tu negocio" : "Adapted to your business"}
          </p>
        </div>

        <div>
          <p className="text-sm font-bold text-white">
            {language === "es" ? "Innovación tecnológica" : "Technology innovation"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {language === "es" ? "Procesos más eficientes" : "More efficient processes"}
          </p>
        </div>
      </div>
    </div>

    {/* Elemento visual tecnológico */}
    <div className="relative mx-auto flex w-full max-w-lg items-center justify-center">

      <div className="absolute h-72 w-72 rounded-full border border-blue-400/10 md:h-96 md:w-96" />
      <div className="absolute h-60 w-60 rounded-full border border-cyan-400/10 md:h-80 md:w-80" />

      <div className="relative w-full rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-800/90 to-slate-950/90 p-5 shadow-2xl shadow-blue-950/50 backdrop-blur-xl md:p-8">

        <div className="flex items-center justify-between border-b border-white/10 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
              NEXXORE
            </p>
            <p className="mt-1 text-sm font-bold text-white">
              Solutions
            </p>
          </div>

          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-400/80" />
          </div>
        </div>

        <div className="py-9">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 text-3xl font-black text-white shadow-lg shadow-blue-900/50">
            N
          </div>

          <h3 className="mt-7 text-2xl font-extrabold text-white">
            {language === "es" ? "Transforma tu negocio" : "Transform your business"}
          </h3>

          <p className="mt-3 text-sm leading-7 text-slate-400">
            {language === "es"
              ? "Integra tecnología, optimiza procesos y descubre nuevas oportunidades."
              : "Integrate technology, optimize processes and discover new opportunities."}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-blue-400/10 bg-blue-500/10 p-4">
            <span className="text-xl text-blue-400">⌘</span>
            <p className="mt-3 text-sm font-bold text-white">
              {language === "es" ? "Automatización" : "Automation"}
            </p>
          </div>

          <div className="rounded-2xl border border-cyan-400/10 bg-cyan-500/10 p-4">
            <span className="text-xl text-cyan-400">◇</span>
            <p className="mt-3 text-sm font-bold text-white">
              {language === "es" ? "Desarrollo" : "Development"}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
          <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
          <p className="text-xs font-medium text-slate-300">
            {language === "es" ? "Tecnología para avanzar" : "Technology to move forward"}
          </p>
        </div>
      </div>
    </div>
  </div>
</section>


      <section id="about" className="mx-auto max-w-7xl px-6 py-20">
        <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
          NEXXORE SOLUTIONS
        </p>
        <h2 className="mt-3 text-3xl font-bold md:text-4xl">
          {t.servicesTitle}
        </h2>
        <p className="mt-4 max-w-2xl text-slate-600">
          {t.servicesDescription}
        </p>


<section id="nosotros" className="relative overflow-hidden bg-slate-950 px-6 py-28">
  <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
  <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />

  <div className="relative mx-auto max-w-7xl">
    <div className="grid items-center gap-16 lg:grid-cols-2">
      <div>
        <div className="mb-6 inline-flex items-center gap-3 rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-blue-300">
            {language === "es" ? "Conócenos" : "Get to know us"}
          </span>
        </div>

        <h2 className="mb-8 text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">
          {language === "es" ? (
            <>
              Tecnología que impulsa el{" "}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                crecimiento
              </span>{" "}
              de tu negocio.
            </>
          ) : (
            <>
              Technology that drives your business{" "}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
                growth
              </span>.
            </>
          )}
        </h2>

       <p className="max-w-2xl text-lg leading-8 text-slate-300">
  {companySettings.description ||
    (language === "es"
      ? "Nexxore Solutions nace con el propósito de acercar la tecnología a las empresas, ofreciendo soluciones digitales personalizadas que permiten optimizar procesos, mejorar la organización y aprovechar nuevas oportunidades."
      : "Nexxore Solutions was created to bring technology closer to businesses by offering customized digital solutions that optimize processes, improve organization, and help companies seize new opportunities.")}
</p>

        <div className="mt-10 border-l-2 border-cyan-400 pl-5">
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-300">
            Nexxore Solutions
          </p>
          <p className="mt-2 text-xl font-medium text-white">
            {language === "es"
              ? "Tu camino a la digitalización."
              : "Your path to digitalization."}
          </p>
        </div>
      </div>

      <div className="relative">
        <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-blue-600/20 to-cyan-400/10 blur-2xl" />

        <div className="relative rounded-3xl border border-white/10 bg-white/[0.05] p-8 shadow-2xl backdrop-blur-xl md:p-10">
          <div className="mb-10 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400">
                {language === "es" ? "Nuestra filosofía" : "Our philosophy"}
              </p>
              <h3 className="mt-2 text-2xl font-bold text-white">
                {language === "es" ? "Innovación con propósito" : "Innovation with purpose"}
              </h3>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/15 text-2xl font-bold text-cyan-300">
              N
            </div>
          </div>

          <div className="space-y-7">
            {[
              {
                icon: "☼",
                title: language === "es" ? "Soluciones inteligentes" : "Smart solutions",
                description: language === "es"
                  ? "Tecnología pensada para resolver problemas reales de cada negocio."
                  : "Technology designed to solve real problems for every business."
              },
              {
                icon: "↗",
                title: language === "es" ? "Crecimiento continuo" : "Continuous growth",
                description: language === "es"
                  ? "Herramientas que ayudan a mejorar procesos y aprovechar oportunidades."
                  : "Tools that help improve processes and make the most of new opportunities."
              },
              {
                icon: "✓",
                title: language === "es" ? "Compromiso y confianza" : "Commitment and trust",
                description: language === "es"
                  ? "Relaciones basadas en la responsabilidad, la calidad y la transparencia."
                  : "Relationships built on responsibility, quality, and transparency."
              }
            ].map((item, index) => (
              <div key={index} className="flex gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-xl text-cyan-300">
                  {item.icon}
                </div>
                <div>
                  <h4 className="font-bold text-white">{item.title}</h4>
                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-blue-400/20 bg-blue-500/10 p-5">
            <p className="text-sm leading-6 text-blue-100">
              {language === "es"
                ? "Creemos que la tecnología no debe ser una complicación, sino una herramienta para avanzar."
                : "We believe technology should not be a complication, but a tool for moving forward."}
            </p>
          </div>
        </div>
      </div>
    </div>

    <div className="mt-24 grid gap-6 md:grid-cols-3">
      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 transition duration-300 hover:-translate-y-1 hover:border-blue-400/40">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/15 text-2xl text-blue-300">◎</div>
        <h3 className="mb-4 text-2xl font-bold text-white">
          {language === "es" ? "Nuestra misión" : "Our mission"}
        </h3>
        <p className="leading-7 text-slate-400">
          {language === "es"
            ? "Facilitar la transformación digital de las empresas mediante soluciones tecnológicas accesibles, prácticas y adaptadas a sus necesidades."
            : "To facilitate the digital transformation of businesses through accessible, practical technology solutions tailored to their needs."}
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/15 text-2xl text-cyan-300">◉</div>
        <h3 className="mb-4 text-2xl font-bold text-white">
          {language === "es" ? "Nuestra visión" : "Our vision"}
        </h3>
        <p className="leading-7 text-slate-400">
          {language === "es"
            ? "Ser una empresa tecnológica reconocida por ayudar a los negocios a crecer, innovar y evolucionar mediante la tecnología."
            : "To become a recognized technology company that helps businesses grow, innovate, and evolve through technology."}
        </p>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8 transition duration-300 hover:-translate-y-1 hover:border-indigo-400/40">
        <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/15 text-2xl text-indigo-300">✦</div>
        <h3 className="mb-5 text-2xl font-bold text-white">
          {language === "es" ? "Nuestros valores" : "Our values"}
        </h3>
        <ul className="space-y-3 text-slate-400">
          {(language === "es"
            ? ["Innovación", "Compromiso", "Responsabilidad", "Calidad", "Adaptabilidad", "Confianza"]
            : ["Innovation", "Commitment", "Responsibility", "Quality", "Adaptability", "Trust"]
          ).map((value) => (
            <li key={value} className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
              {value}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
</section>


        
<div
  id="services"
  className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4"
>
  {publicServices.length > 0 ? (
    publicServices.map((service, index) => (
      <article
        key={service.id}
        className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-300 hover:shadow-2xl hover:shadow-blue-100"
      >
        {/* Decoración superior */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-600 opacity-70 transition group-hover:opacity-100" />

        {/* Número e icono */}
        <div className="flex items-center justify-between">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-xl font-black text-white shadow-lg shadow-blue-200 transition duration-300 group-hover:scale-110">
            {String(index + 1).padStart(2, "0")}
          </div>

          <span className="text-2xl text-blue-200 transition group-hover:text-blue-500">
            ✦
          </span>
        </div>

        {/* Información */}
        <h3 className="mt-8 text-xl font-bold leading-snug text-slate-900 transition group-hover:text-blue-700">
          {service.name}
        </h3>

        <p className="mt-4 flex-1 text-sm leading-7 text-slate-500">
          {service.description ||
            (language === "es"
              ? "Una solución tecnológica diseñada para optimizar los procesos de tu negocio."
              : "A technology solution designed to optimize your business processes.")}
        </p>

        {/* Precio */}
        <div className="mt-7 border-t border-slate-100 pt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {language === "es" ? "Inversión" : "Investment"}
          </p>

          <p className="mt-2 text-lg font-extrabold text-blue-600">
            {Number(service.price) > 0
              ? `RD$ ${Number(service.price).toLocaleString("es-DO")}`
              : language === "es"
                ? "Precio por cotización"
                : "Price on request"}
          </p>
        </div>

        <a
          href="#cotizacion"
          className="mt-6 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-sm font-bold text-blue-700 transition duration-300 hover:border-blue-600 hover:bg-blue-600 hover:text-white"
        >
          <span>
            {language === "es" ? "Solicitar información" : "Request information"}
          </span>
          <span className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </a>
      </article>
    ))
  ) : (
    t.services.map((service, index) => (
      <article
        key={service[0]}
        className="group rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-100"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-xl font-black text-white shadow-lg shadow-blue-200">
          {String(index + 1).padStart(2, "0")}
        </div>

        <h3 className="mt-8 text-xl font-bold text-slate-900 transition group-hover:text-blue-700">
          {service[0]}
        </h3>

        <p className="mt-4 text-sm leading-7 text-slate-500">
          {service[1]}
        </p>

        <a
          href="#cotizacion"
          className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-blue-600 transition hover:text-blue-800"
        >
          {language === "es" ? "Más información" : "More information"}
          <span>→</span>
        </a>
      </article>
    ))
  )}
</div>

      </section>

<section id="catalogo" className="relative overflow-hidden bg-slate-950 px-6 py-28">
  {/* Elementos decorativos */}
  <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl" />
  <div className="pointer-events-none absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />

  <div className="relative mx-auto max-w-7xl">

    {/* Encabezado */}
    <div className="mx-auto max-w-3xl text-center">
      <span className="inline-flex items-center rounded-full border border-blue-400/20 bg-blue-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-blue-400">
        {language === "es" ? "Nuestras soluciones" : "Our solutions"}
      </span>

      <h2 className="mt-7 text-4xl font-extrabold leading-tight tracking-tight text-white md:text-5xl lg:text-6xl">
        {language === "es"
          ? "Tecnología que impulsa tu negocio."
          : "Technology that drives your business."}
      </h2>

      <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-400 md:text-lg">
        {language === "es"
          ? "Explora nuestras soluciones tecnológicas y encuentra las herramientas que necesitas para llevar tu negocio al siguiente nivel."
          : "Explore our technology solutions and find the tools you need to take your business to the next level."}
      </p>
    </div>

    {/* Catálogo */}
    <div className="mt-16">
      {catalogLoading ? (
        <div className="py-20 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-blue-500" />
          <p className="mt-5 text-sm text-slate-400">
            {language === "es" ? "Cargando soluciones..." : "Loading solutions..."}
          </p>
        </div>
      ) : publicProducts.length === 0 ? (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 px-6 py-20 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10 text-3xl text-blue-400">
            ✦
          </div>

          <h3 className="mt-6 text-2xl font-bold text-white">
            {language === "es" ? "Próximamente" : "Coming soon"}
          </h3>

          <p className="mx-auto mt-3 max-w-md text-slate-400">
            {language === "es"
              ? "Estamos preparando nuevas soluciones tecnológicas para tu negocio."
              : "We are preparing new technology solutions for your business."}
          </p>
        </div>
      ) : (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {publicProducts.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-2 hover:border-blue-500/50 hover:shadow-2xl hover:shadow-blue-950/40"
            >
              {/* Imagen */}
              <div className="relative h-52 overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-blue-400/20 bg-blue-500/10 text-4xl font-black text-blue-400 shadow-xl shadow-blue-950/30">
                      N
                    </div>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

                {product.service_categories?.name && (
                  <span className="absolute bottom-4 left-4 rounded-full border border-white/10 bg-slate-950/80 px-3 py-1.5 text-xs font-semibold text-blue-300 backdrop-blur-md">
                    {product.service_categories.name}
                  </span>
                )}
              </div>

              {/* Información */}
              <div className="flex flex-1 flex-col p-6">
                <h3 className="text-xl font-bold text-white transition group-hover:text-blue-400">
                  {product.name}
                </h3>

                <p className="mt-3 min-h-12 text-sm leading-7 text-slate-400">
                  {product.description ||
                    (language === "es"
                      ? "Una solución diseñada para mejorar la gestión de tu negocio."
                      : "A solution designed to improve your business management.")}
                </p>

                <div className="mt-6 border-t border-slate-800 pt-5">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    {language === "es" ? "Precio" : "Price"}
                  </p>

                  <p className="mt-2 text-xl font-extrabold text-blue-400">
                    {Number(product.price) > 0
                      ? `RD$ ${Number(product.price).toLocaleString("es-DO")}`
                      : language === "es"
                        ? "Por cotización"
                        : "On request"}
                  </p>
                </div>

                <a
                  href="#cotizacion"
                  className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-bold text-white transition duration-300 hover:bg-blue-500"
                >
                  {language === "es"
                    ? "Solicitar cotización"
                    : "Request a quote"}
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>

    {/* Pie del catálogo */}
    <div className="mt-16 border-t border-slate-800 pt-8 text-center">
      <p className="text-sm text-slate-500">
        {language === "es"
          ? "¿No encuentras lo que necesitas? Podemos desarrollar una solución personalizada para tu negocio."
          : "Can't find what you need? We can develop a customized solution for your business."}
      </p>

      <a
        href="#cotizacion"
        className="mt-4 inline-flex items-center gap-2 font-semibold text-blue-400 transition hover:text-blue-300"
      >
        {language === "es" ? "Hablemos de tu proyecto" : "Let's talk about your project"}
        <span>→</span>
      </a>
    </div>
  </div>
</section>


{/* FORMULARIO DE COTIZACIÓN */}
<section id="cotizacion" className="relative overflow-hidden bg-slate-100 px-6 py-28">

  <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-blue-200/40 blur-3xl" />
  <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-cyan-200/30 blur-3xl" />

  <div className="relative mx-auto max-w-5xl">

    <div className="mb-14 text-center">
      <span className="inline-flex rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-blue-700">
        {t.quoteSubtitle}
      </span>

      <h2 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 md:text-5xl">
        {t.quoteTitle}
      </h2>

      <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-slate-600 md:text-lg">
        {t.quoteDescription}
      </p>
    </div>

    <form
      onSubmit={handleQuoteSubmit}
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-300/40 md:p-10"
    >

      <div className="mb-9 flex items-center gap-4 border-b border-slate-100 pb-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-2xl text-white shadow-lg shadow-blue-200">
          ✦
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {language === "es" ? "Cuéntanos sobre tu proyecto" : "Tell us about your project"}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {language === "es" ? "Completa los siguientes datos." : "Complete the following information."}
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            {t.quoteName}
          </label>
          <input
            type="text"
            name="full_name"
            placeholder={language === "es" ? "Tu nombre" : "Your name"}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            {t.quoteEmail}
          </label>
          <input
            type="email"
            name="email"
            placeholder={language === "es" ? "Tu correo electrónico" : "Your email address"}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            {t.quoteBusiness}
          </label>
          <input
            type="text"
            name="business_name"
            placeholder={language === "es" ? "Nombre de tu empresa o negocio" : "Your business name"}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-bold text-slate-700">
            {t.quoteService}
          </label>
          <select
            name="service"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            required
            defaultValue=""
          >
            <option value="" disabled>{t.quoteServicePlaceholder}</option>

            {publicProducts.map((product) => (
              <option key={`product-${product.id}`} value={product.name}>
                {product.name}
              </option>
            ))}

            {publicServices.map((service) => (
              <option key={`service-${service.id}`} value={service.name}>
                {service.name}
              </option>
            ))}

            <option value="Otro">
              {language === "es" ? "Otra solución" : "Other solution"}
            </option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-bold text-slate-700">
            {t.quoteBudget}
          </label>
          <select
            name="budget"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            defaultValue=""
          >
            <option value="" disabled>{t.quoteBudgetPlaceholder}</option>
            <option value="Menos de RD$5,000">
              {language === "es" ? "Menos de RD$5,000" : "Under RD$5,000"}
            </option>
            <option value="RD$5,000 – RD$10,000">RD$5,000 – RD$10,000</option>
            <option value="RD$10,000 – RD$25,000">RD$10,000 – RD$25,000</option>
            <option value="RD$25,000 – RD$50,000">RD$25,000 – RD$50,000</option>
            <option value="Más de RD$50,000">
              {language === "es" ? "Más de RD$50,000" : "Over RD$50,000"}
            </option>
            <option value="Aún no lo he definido">
              {language === "es" ? "Aún no lo he definido" : "Not decided yet"}
            </option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-bold text-slate-700">
            {t.quoteProject}
          </label>
          <textarea
            name="project_description"
            rows={5}
            placeholder={t.quoteProjectPlaceholder}
            className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            required
          />
        </div>

      </div>

      <div className="mt-6 flex justify-center">
        <div ref={turnstileRef}></div>
      </div>

      <button
        type="submit"
        className="mt-8 w-full rounded-xl bg-blue-600 px-6 py-4 font-bold text-white shadow-lg shadow-blue-600/20 transition duration-300 hover:-translate-y-0.5 hover:bg-blue-700"
      >
        {t.quoteSubmit} →
      </button>

      {quoteMessage && (
        <p className="mt-5 rounded-xl border border-green-200 bg-green-50 p-4 text-center text-sm font-semibold text-green-700">
          {quoteMessage}
        </p>
      )}

      <p className="mt-6 text-center text-xs leading-6 text-slate-500">
        {t.quotePrivacy}
      </p>

    </form>
  </div>
</section>

{/* CONTACTO */}

<section id="contact" className="relative overflow-hidden bg-[#080F1E] px-6 py-24 text-white">
  <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />
  <div className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl" />

  <div className="relative mx-auto max-w-6xl">
    <div className="mb-16 text-center">
      <span className="inline-flex rounded-full border border-blue-400/20 bg-blue-500/10 px-5 py-2 text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
        NEXXORE SOLUTIONS
      </span>

      <h2 className="mx-auto mt-6 max-w-3xl text-3xl font-extrabold leading-tight md:text-5xl">
        {language === "es"
          ? "Hagamos crecer tu negocio con tecnología."
          : "Let's grow your business with technology."}
      </h2>

      <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-300">
        {language === "es"
          ? "Estamos aquí para escuchar tus ideas, conocer tus necesidades y ayudarte a encontrar la solución tecnológica adecuada para tu empresa."
          : "We are here to hear your ideas, understand your needs, and help you find the right technology solution for your business."}
      </p>
    </div>

    <div className="grid gap-6 md:grid-cols-3">
      <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-8 transition hover:border-blue-400/40">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-blue-500/15 text-2xl text-blue-300">
          ✉
        </div>
        <h3 className="text-xl font-bold">
          {language === "es" ? "Correo electrónico" : "Email"}
        </h3>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          {language === "es"
            ? "Escríbenos y cuéntanos sobre tu proyecto."
            : "Send us a message and tell us about your project."}
        </p>
        <a
          href={`mailto:${companySettings.email}`}
          className="mt-6 inline-block break-all font-semibold text-blue-300 transition hover:text-cyan-300"
        >
          {companySettings.email}
        </a>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-8 transition hover:border-green-400/40">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-green-500/15 text-2xl text-green-400">
          ☎
        </div>
        <h3 className="text-xl font-bold">WhatsApp</h3>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          {language === "es"
            ? "Comunícate directamente con nuestro equipo."
            : "Contact our team directly through WhatsApp."}
        </p>
        <a
          href={`https://wa.me/${companySettings.phone.replace(/\D/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block font-semibold text-green-400 transition hover:text-green-300"
        >
          {companySettings.phone}  →
        </a>
      </div>

      <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-8 transition hover:border-cyan-400/40">
        <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-cyan-500/15 text-2xl text-cyan-300">
          ◎
        </div>
        <h3 className="text-xl font-bold">
          {language === "es" ? "Ubicación" : "Location"}
        </h3>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          {language === "es"
            ? "Conectamos negocios con soluciones tecnológicas desde:"
            : "Connecting businesses with technology solutions from:"}
        </p>
        <p className="mt-6 font-semibold text-cyan-300">
          {companySettings.location}
        </p>
      </div>
     {companySettings.website && (
  <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-8 transition hover:border-indigo-400/40">
    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl bg-indigo-500/15 text-2xl text-indigo-300">
      🌐
    </div>

    <h3 className="text-xl font-bold">
      {language === "es" ? "Sitio web" : "Website"}
    </h3>

    <p className="mt-3 text-sm leading-6 text-slate-400">
      {language === "es"
        ? "Conoce más sobre nuestros servicios y soluciones."
        : "Learn more about our services and solutions."}
    </p>

    <a
      href={companySettings.website.startsWith("http")
        ? companySettings.website
        : `https://${companySettings.website}`}
      target="_blank"
      rel="noopener noreferrer"
      className="mt-6 inline-block break-all font-semibold text-indigo-300 transition hover:text-cyan-300"
    >
      {companySettings.website}
    </a>
  </div>
)} 
    </div>

    <div className="mt-12 rounded-3xl border border-blue-400/20 bg-gradient-to-r from-blue-600/15 to-cyan-500/10 px-6 py-12 text-center md:px-12">
      <h3 className="text-2xl font-bold md:text-3xl">
        {language === "es"
          ? "¿Tienes un proyecto en mente?"
          : "Have a project in mind?"}
      </h3>

      <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-300">
        {language === "es"
          ? "Cuéntanos qué necesitas. Estamos listos para ayudarte a dar el siguiente paso."
          : "Tell us what you need. We are ready to help you take the next step."}
      </p>

      <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
        <a
          href="#cotizacion"
          className="rounded-xl bg-blue-600 px-8 py-4 font-bold text-white shadow-lg transition hover:-translate-y-1 hover:bg-blue-500"
        >
          {language === "es" ? "Solicitar cotización" : "Request a quote"}
        </a>

        <a
          href={`https://wa.me/${companySettings.phone.replace(/\D/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-green-400/40 bg-green-500/10 px-8 py-4 font-bold text-green-300 transition hover:-translate-y-1 hover:bg-green-500/20"
        >
          {language === "es" ? "Contactar por WhatsApp" : "Contact us on WhatsApp"}
        </a>
      </div>
    </div>
  </div>
</section>


{/* NEXXORE CLIENT */}
<section id="nexxore-client" className="bg-[#080F1E] px-6 py-20 text-white">
  <div className="mx-auto grid max-w-6xl items-center gap-12 rounded-3xl border border-blue-400/20 bg-gradient-to-br from-blue-950 to-slate-950 p-7 md:p-12 lg:grid-cols-2">
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">NEXXORE CLIENT</p>
      <h2 className="mt-5 text-4xl font-extrabold tracking-tight md:text-5xl">
        {language === "es" ? "Tus proyectos, siempre contigo." : "Your projects, always with you."}
      </h2>
      <p className="mt-6 text-base leading-8 text-slate-300">
        {language === "es" ? "Gestiona tus pedidos, consulta el progreso de tus proyectos y mantente conectado con Nexxore Solutions." : "Manage your orders, track project progress and stay connected with Nexxore Solutions."}
      </p>
      <a href="/client" className="mt-8 inline-flex rounded-xl bg-blue-600 px-7 py-4 font-bold text-white transition hover:bg-blue-500">
        {language === "es" ? "Acceder a Nexxore Client" : "Open Nexxore Client"} →
      </a>
      <p className="mt-4 text-xs text-slate-400">{language === "es" ? "Aplicación web con opción de instalación en dispositivos compatibles." : "Web app with installation on compatible devices."}</p>
    </div>
    <div className="rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8">
      <div className="flex items-center gap-4">
        <Image src="/icons/client-192.png" alt="Nexxore Client" width={72} height={72} className="rounded-2xl bg-white" />
        <div><p className="text-xl font-bold">Nexxore Client</p><p className="mt-1 text-sm text-slate-400">{language === "es" ? "Tu espacio digital" : "Your digital workspace"}</p></div>
      </div>
      <div className="mt-8 space-y-3">
        {(language === "es" ? ["Explora nuestro catálogo", "Realiza y consulta tus pedidos", "Sigue el progreso de tus proyectos", "Instala la aplicación en tu dispositivo"] : ["Explore our catalog", "Place and view orders", "Track your project progress", "Install the app on your device"]).map((feature) => (
          <div key={feature} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200"><span className="font-bold text-cyan-300">✓</span>{feature}</div>
        ))}
      </div>
    </div>
  </div>
</section>

{/* FOOTER */}
<footer className="border-t border-white/10 bg-[#050A13] px-6 py-12 text-center text-sm text-slate-400">

  <div className="mx-auto max-w-7xl">

    <p className="text-xl font-extrabold tracking-wider text-white">
      {companySettings.name}
    </p>

    <p className="mt-3">
      {companySettings.slogan}
    </p>

    <div className="mx-auto my-8 h-px max-w-3xl bg-white/10" />

    <div className="flex flex-col items-center justify-between gap-5 md:flex-row">

      <p className="text-xs text-slate-500">
     © 2026 {companySettings.name}. {language === "es" ? "Todos los derechos reservados." : "All rights reserved."}
      </p>

      <a
        href="/admin/login"
        className="inline-flex items-center gap-2 text-slate-400 transition hover:text-blue-400"
      >
        <span>🔒</span>
        {language === "es" ? "Acceso administrativo" : "Admin access"}
      </a>

    </div>

  </div>
</footer>


    </main>
  );
}