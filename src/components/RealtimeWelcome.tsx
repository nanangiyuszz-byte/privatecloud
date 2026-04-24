import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { maskName } from "@/lib/format";
import { Sparkles } from "lucide-react";

/**
 * Listen for new profile inserts (= new signups) and show a welcome toast
 * with masked name for privacy.
 */
export function RealtimeWelcome() {
  const startedAt = useRef<number>(Date.now());

  useEffect(() => {
    const channel = supabase
      .channel("profiles-welcome")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "profiles" },
        (payload) => {
          const created = new Date(
            (payload.new as { created_at?: string })?.created_at ?? Date.now(),
          ).getTime();
          // Skip events fired before subscription started (initial load)
          if (created < startedAt.current - 5000) return;

          const name = (payload.new as { full_name?: string })?.full_name ?? "Pengguna";
          toast(`Selamat datang ${maskName(name)} di PrivatKeep!`, {
            description: "Anggota baru saja bergabung 🎉",
            icon: <Sparkles className="size-4 text-[var(--neon)]" />,
            duration: 4500,
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return null;
}
