import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Cloud, Lock, Sparkles, Zap, ArrowRight } from "lucide-react";
import { Logo, LoadingScreen } from "@/components/Logo";
import { InstallButton } from "@/components/InstallButton";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { registerServiceWorker } from "@/lib/pwa";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) throw redirect({ to: "/dashboard" });
  },
  component: Landing,
});

function Landing() {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    registerServiceWorker();
  }, []);

  return (
    <>
      {!loaded && <LoadingScreen onDone={() => setLoaded(true)} />}
      <LandingContent />
    </>
  );
}

function LandingContent() {
  const { user } = useAuth();

  return (
    <div className="relative min-h-screen flex flex-col">
      <header className="px-5 sm:px-8 pt-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Logo size={36} />
          <span className="font-semibold tracking-tight text-lg">
            Privat<span className="text-gradient-glow">Keep</span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <InstallButton variant="ghost" />
          <Link
            to={user ? "/dashboard" : "/login"}
            className="btn-neon rounded-full px-4 py-2 text-sm font-semibold"
          >
            {user ? "Dashboard" : "Masuk"}
          </Link>
        </div>
      </header>

      <main className="flex-1 px-5 sm:px-8 py-12 sm:py-20 flex flex-col items-center text-center max-w-4xl mx-auto w-full">
        <div className="glass rounded-full px-3.5 py-1.5 text-[11px] tracking-widest uppercase text-muted-foreground inline-flex items-center gap-1.5 animate-fade-up">
          <Sparkles className="size-3 text-[var(--neon)]" />
          Smart Storage Premium
        </div>

        <h1 className="mt-6 text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05] animate-fade-up">
          Bebaskan memorimu.
          <br />
          <span className="text-gradient">Simpan yang berharga.</span>
        </h1>

        <p
          className="mt-5 text-base sm:text-lg text-muted-foreground max-w-xl animate-fade-up"
          style={{ animationDelay: "100ms" }}
        >
          PrivatKeep adalah ruang penyimpanan pintar untuk foto, video, dan dokumenmu —
          dengan tampilan modern dan keamanan tingkat tinggi.
        </p>

        <div
          className="mt-9 flex flex-col sm:flex-row items-center gap-3 animate-fade-up"
          style={{ animationDelay: "200ms" }}
        >
          <Link
            to={user ? "/dashboard" : "/login"}
            className="btn-neon rounded-full px-6 py-3 text-sm font-semibold inline-flex items-center gap-2"
          >
            Mulai Sekarang <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/leaderboard"
            className="glass rounded-full px-6 py-3 text-sm font-medium hover:bg-white/[0.08] transition"
          >
            Lihat Peringkat
          </Link>
        </div>

        <div
          className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 w-full animate-fade-up"
          style={{ animationDelay: "300ms" }}
        >
          <Feature
            icon={<Cloud className="size-5" />}
            title="Cloud Aman"
            desc="Penyimpanan terenkripsi & terisolasi per pengguna."
          />
          <Feature
            icon={<Zap className="size-5" />}
            title="Upload Cepat"
            desc="Progress bar neon real-time, mendukung file besar."
          />
          <Feature
            icon={<Lock className="size-5" />}
            title="Privasi Penuh"
            desc="Email & data sensitif disensor di publik."
          />
        </div>
      </main>
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="glass rounded-2xl p-5 text-left">
      <div className="size-10 rounded-xl glass-subtle flex items-center justify-center text-[var(--neon)] mb-3">
        {icon}
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}
