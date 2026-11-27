
"use client";

import { useEffect, useState } from "react";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
}

export default function InstallButton() {
  const [installPrompt, setInstallPrompt] =
    useState<InstallPromptEvent | null>(null);

  const [installed, setInstalled] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia(
      "(display-mode: standalone)"
    ).matches;

    setInstalled(standalone);

    function handleBeforeInstall(event: Event) {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    }

    function handleInstalled() {
      setInstalled(true);
      setInstallPrompt(null);
      setShowInstructions(false);
    }

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstall
    );

    window.addEventListener(
      "appinstalled",
      handleInstalled
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstall
      );

      window.removeEventListener(
        "appinstalled",
        handleInstalled
      );
    };
  }, []);

  async function handleInstall() {
    if (!installPrompt) {
      setShowInstructions(true);
      return;
    }

    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } catch {
      setShowInstructions(true);
    } finally {
      setInstallPrompt(null);
    }
  }

  if (installed) return null;

  return (
    <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5">

      <div className="flex items-center gap-4">

        <img
          src="/icons/client-192.png"
          alt="Nexxore Client"
          className="h-14 w-14 rounded-xl bg-white shadow-sm"
        />

        <div className="flex-1">
          <h3 className="font-bold text-slate-900">
            Instala Nexxore Client
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-600">
            Accede a tus pedidos y proyectos directamente
            desde tu dispositivo.
          </p>
        </div>

      </div>

      <button
        type="button"
        onClick={handleInstall}
        className="mt-4 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
      >
        ↓ Instalar aplicación
      </button>

      {showInstructions && (
        <div className="mt-4 rounded-xl bg-white p-4 text-sm text-slate-600">

          <p className="mb-2 font-bold text-slate-900">
            Instalación manual
          </p>

          <p>
            Android: abre el menú de Chrome (⋮) y busca
            Instalar aplicación o Añadir a pantalla de inicio.
          </p>

          <p className="mt-3">
            iPhone: abre la página en Safari, presiona
            Compartir y selecciona Añadir a pantalla de inicio.
          </p>

          <button
            type="button"
            onClick={() => setShowInstructions(false)}
            className="mt-3 font-semibold text-blue-600"
          >
            Entendido
          </button>

        </div>
      )}

    </div>
  );
}
