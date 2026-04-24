import { createFileRoute, Link, Outlet, redirect, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Home, User, Trophy, LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { InstallButton } from "@/components/InstallButton";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ location }) => {
    if (typeof window === "undefined") return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      throw redirect({ to: "/login", search: { redirect: location.href } as never });
    }
  },
  component: AppLayout,
});

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/leaderboard", label: "Peringkat", icon: Trophy },
  { to: "/profile", label: "Profil", icon: User },
] as const;

function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location.pathname]);

  const handleLogout = async () => {
    await signOut();
    navigate({ to: "/" });
  };

  const displayName =
    (user?.user_metadata?.full_name as string | undefined) ??
    user?.email?.split("@")[0] ??
    "Pengguna";
  const avatarUrl = user?.user_metadata?.avatar_url as string | undefined;

  return (
    <div className="min-h-screen flex">
      {/* Sidebar — desktop */}
      <aside className="hidden md:flex flex-col w-64 shrink-0 sticky top-0 h-screen p-4">
        <div className="glass-strong rounded-3xl flex-1 flex flex-col p-5">
          <Link to="/dashboard" className="flex items-center gap-2.5 px-2">
            <Logo size={36} />
            <span className="font-bold tracking-tight text-lg">
              Privat<span className="text-gradient-glow">Keep</span>
            </span>
          </Link>

          <nav className="mt-8 flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeProps={{ className: "bg-white/[0.08] text-foreground neon-border" }}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.04] transition"
              >
                <item.icon className="size-4" />
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto space-y-3">
            <InstallButton />
            <Link to="/profile" className="glass rounded-2xl p-3 flex items-center gap-3 hover:bg-white/[0.06] transition">
              <Avatar url={avatarUrl} name={displayName} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{displayName}</p>
                <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
              </div>
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
            >
              <LogOut className="size-4" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 px-4 pt-3">
        <div className="glass-strong rounded-2xl flex items-center justify-between px-3 py-2.5">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Logo size={28} />
            <span className="font-semibold tracking-tight">PrivatKeep</span>
          </Link>
          <button
            onClick={() => setOpen(true)}
            className="size-9 rounded-xl glass flex items-center justify-center"
            aria-label="Menu"
          >
            <Menu className="size-4" />
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 animate-fade-up">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 right-0 w-72 p-4">
            <div className="glass-strong rounded-3xl h-full flex flex-col p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Logo size={32} />
                  <span className="font-bold">PrivatKeep</span>
                </div>
                <button onClick={() => setOpen(false)} className="size-9 rounded-xl glass flex items-center justify-center">
                  <X className="size-4" />
                </button>
              </div>
              <nav className="mt-8 flex flex-col gap-1">
                {NAV.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    activeProps={{ className: "bg-white/[0.08] text-foreground" }}
                    className="flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/[0.04] transition"
                  >
                    <item.icon className="size-4" />
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto space-y-3">
                <InstallButton />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition"
                >
                  <LogOut className="size-4" />
                  Keluar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 min-w-0 pt-16 md:pt-4 px-4 sm:px-6 pb-24">
        <Outlet />
      </main>
    </div>
  );
}

function Avatar({ url, name }: { url?: string; name: string }) {
  const initial = name.trim()[0]?.toUpperCase() ?? "?";
  if (url) {
    return (
      <img
        src={url}
        alt={name}
        width={40}
        height={40}
        className="size-10 rounded-xl object-cover ring-1 ring-white/10"
      />
    );
  }
  return (
    <div className="size-10 rounded-xl btn-neon flex items-center justify-center font-bold text-sm">
      {initial}
    </div>
  );
}
