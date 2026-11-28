"use client";

import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
        if (event === "PASSWORD_RECOVERY" && session) {
          setAuthorized(true);
          setErrorMessage("");
          setLoading(false);
        }
      });

    const timeout = window.setTimeout(() => {
      setLoading(false);
    }, 5000);

    return () => {
      subscription.unsubscribe();
      window.clearTimeout(timeout);
    };
  }, []);

  async function handleResetPassword(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!authorized || busy) return;

    setErrorMessage("");

    if (
      password.length < 8 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      setErrorMessage(
        "Usa al menos 8 caracteres, una mayúscula, una minúscula y un número."
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Las contraseñas no coinciden.");
      return;
    }

    setBusy(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setPassword("");
      setConfirmPassword("");
      setSuccess(true);

      await supabase.auth.signOut();

    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la contraseña."
      );
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#060d1f] px-4 py-3 text-white outline-none focus:border-blue-500";

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#060d1f] px-5 py-12 text-white">

      <div className="w-full max-w-md">

        <div className="mb-8 text-center">

          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-3xl font-bold shadow-lg shadow-blue-600/30">
            N
          </div>

          <h1 className="text-2xl font-bold">
            Nexxore <span className="text-blue-400">Client</span>
          </h1>

          <p className="mt-2 text-xs uppercase tracking-widest text-slate-400">
            Nexxore Solutions
          </p>

        </div>

        <section className="rounded-3xl border border-white/10 bg-[#101b30] p-7 shadow-2xl">

          {loading ? (

            <p className="text-center text-slate-400">
              Verificando enlace de recuperación...
            </p>

          ) : success ? (

            <div className="space-y-5 text-center">

              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 text-3xl text-green-400">
                ✓
              </div>

              <h2 className="text-2xl font-bold">
                Contraseña actualizada
              </h2>

              <p className="text-sm text-slate-400">
                Tu contraseña se ha actualizado correctamente.
                Ya puedes iniciar sesión con tu nueva contraseña.
              </p>

              <a
                href="/client"
                className="block rounded-xl bg-blue-600 p-3 font-bold transition hover:bg-blue-500"
              >
                Volver a Nexxore Client
              </a>

            </div>

          ) : !authorized ? (

            <div className="space-y-5 text-center">

              <h2 className="text-xl font-bold">
                Enlace no válido
              </h2>

              <p className="text-sm text-slate-400">
                No pudimos verificar el enlace de recuperación.
                Solicita un nuevo correo desde Nexxore Client.
              </p>

              <a
                href="/client"
                className="block rounded-xl bg-blue-600 p-3 font-bold"
              >
                Volver a Nexxore Client
              </a>

            </div>

          ) : (

            <form
              onSubmit={handleResetPassword}
              className="space-y-5"
            >

              <div className="text-center">

                <h2 className="text-2xl font-bold">
                  Nueva contraseña
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  Establece una nueva contraseña para proteger tu cuenta.
                </p>

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Nueva contraseña
                </label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />

              </div>

              <div>

                <label className="mb-2 block text-sm font-medium">
                  Confirmar contraseña
                </label>

                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  className={inputClass}
                  required
                  autoComplete="new-password"
                />

              </div>

              <p className="text-xs leading-relaxed text-slate-400">
                Utiliza al menos 8 caracteres, incluyendo una
                mayúscula, una minúscula y un número.
              </p>

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-blue-600 p-3 font-bold transition hover:bg-blue-500 disabled:opacity-50"
              >
                {busy
                  ? "Actualizando..."
                  : "Actualizar contraseña"}
              </button>

            </form>

          )}

        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          Nexxore Solutions · Tu camino a la digitalización.
        </p>

      </div>

    </main>
  );
}