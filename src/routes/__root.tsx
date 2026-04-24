import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { ExternalHub } from "@/components/ExternalHub";
import { RealtimeWelcome } from "@/components/RealtimeWelcome";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass-strong rounded-3xl p-10 max-w-md text-center">
        <h1 className="text-7xl font-bold text-gradient-glow">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Halaman tidak ditemukan</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Halaman yang kamu cari tidak ada atau telah dipindahkan.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="btn-neon inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content:
          "width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover",
      },
      { title: "PrivatKeep — Smart Storage untuk Hidup Digitalmu" },
      {
        name: "description",
        content:
          "Simpan foto, video, dan dokumen dengan aman. Bebaskan memori HP-mu bersama PrivatKeep.",
      },
      { name: "theme-color", content: "#0a0a14" },
      { name: "author", content: "PrivatKeep" },
      { property: "og:title", content: "PrivatKeep — Smart Storage" },
      {
        property: "og:description",
        content: "Smart storage premium dengan tampilan Glass-Cyber.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", href: "/icon-192.png", type: "image/png" },
      { rel: "apple-touch-icon", href: "/icon-192.png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <AuthProvider>
      <Outlet />
      <RealtimeWelcome />
      <ExternalHub />
      <Toaster
        theme="dark"
        position="top-center"
        toastOptions={{
          classNames: {
            toast: "glass-strong !border-white/10 !text-foreground",
          },
        }}
      />
    </AuthProvider>
  );
}
