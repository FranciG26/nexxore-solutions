
import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import InstallButton from "./InstallButton";

export const metadata: Metadata = {
  title: "Nexxore Client",
  description:
    "Gestiona tus pedidos y proyectos con Nexxore Solutions.",
  applicationName: "Nexxore Client",
  manifest: "/client-manifest.json",
  icons: {
    icon: "/icons/client-192.png",
    apple: "/icons/client-192.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Nexxore Client",
  },
};

export const viewport: Viewport = {
  themeColor: "#080F1E",
  width: "device-width",
  initialScale: 1,
};

export default function ClientLayout({
  children,
}: {
  children: ReactNode;
}) {
 return (
  <>
    {children}

    <div className="mx-auto max-w-5xl px-5 pb-28 pt-6">
      <InstallButton />
    </div>
  </>
);
}
