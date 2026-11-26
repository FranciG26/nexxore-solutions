
"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setMessage("Correo electrónico o contraseña incorrectos.");
        return;
      }

      window.location.href = "/admin";
    } catch {
      setMessage("Ocurrió un error al iniciar sesión. Inténtalo nuevamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#080F1E] px-5 py-12 text-white">

      <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[120px]" />

      <div className="relative grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] shadow-2xl backdrop-blur-xl lg:grid-cols-2">

        {/* Panel de presentación */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-700 via-blue-900 to-[#080F1E] p-12 lg:flex">

          <div className="absolute -right-24 top-20 h-72 w-72 rounded-full border border-white/10" />
          <div className="absolute -right-12 top-32 h-48 w-48 rounded-full border border-white/10" />

          <div className="relative">
            <div className="mb-10 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-3xl font-extrabold text-white shadow-xl">
              N
            </div>

            <p className="text-sm font-bold uppercase tracking-[0.3em] text-blue-200">
              NEXXORE SOLUTIONS
            </p>

            <h1 className="mt-8 text-4xl font-extrabold leading-tight xl:text-5xl">
              Gestiona tu negocio.
              <span className="mt-2 block text-cyan-300">
                Impulsa tu futuro.
              </span>
            </h1>

            <p className="mt-7 max-w-md text-base leading-8 text-blue-100/80">
              Administra tus servicios, productos, clientes y solicitudes
              desde un solo lugar.
            </p>
          </div>

          <div className="relative mt-16">
            <div className="mb-5 h-px w-full bg-white/20" />
            <p className="text-sm font-medium text-blue-100/70">
              Tu camino a la digitalización.
            </p>
          </div>
        </div>

        {/* Formulario */}
        <div className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-14">

          <div className="mb-10 lg:hidden">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/15 text-2xl font-extrabold text-cyan-300">
              N
            </div>

            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-300">
              NEXXORE SOLUTIONS
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
              Área administrativa
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              Bienvenido
            </h2>

            <p className="mt-3 leading-7 text-slate-400">
              Inicia sesión para acceder al panel de administración.
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-10 space-y-6">

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-200">
                Correo electrónico
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                  ✉
                </span>

                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] py-4 pl-12 pr-4 text-white outline-none transition placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/[0.08] focus:ring-2 focus:ring-blue-500/20"
                  placeholder="correo@ejemplo.com"
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-200">
                Contraseña
              </label>

              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                  ◆
                </span>

                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.05] py-4 pl-12 pr-16 text-white outline-none transition placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/[0.08] focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Introduce tu contraseña"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-blue-300 transition hover:text-cyan-300"
                >
                  {showPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </div>

            {message && (
              <div className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-4 font-bold text-white shadow-lg shadow-blue-950/40 transition duration-300 hover:-translate-y-1 hover:from-blue-500 hover:to-cyan-500 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              {loading ? "Verificando acceso..." : "Iniciar sesión"}
              {!loading && <span>→</span>}
            </button>

          </form>

          <div className="mt-10 border-t border-white/10 pt-7 text-center">
            <a
              href="/"
              className="text-sm font-medium text-slate-400 transition hover:text-cyan-300"
            >
              ← Volver al sitio web
            </a>

            <p className="mt-8 text-xs text-slate-600">
              © 2026 Nexxore Solutions. Todos los derechos reservados.
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}
