import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trophy, Medal, Award } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { formatBytes, maskEmail } from "@/lib/format";

interface LeaderRow {
  id: string;
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  total_bytes: number;
  file_count: number;
}

function LeaderboardView() {
  const { user } = useAuth();
  const [rows, setRows] = useState<LeaderRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("leaderboard")
        .select("*")
        .order("total_bytes", { ascending: false })
        .limit(50);
      if (!error) setRows((data ?? []) as LeaderRow[]);
      setLoading(false);
    })();
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 glass rounded-full px-3 py-1 text-[11px] tracking-widest uppercase text-muted-foreground">
          <Trophy className="size-3 text-[var(--neon)]" />
          Papan Peringkat
        </div>
        <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight">
          <span className="text-gradient">Storage Contributor</span>
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Pengguna dengan kontribusi penyimpanan terbesar.
        </p>
      </div>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 glass rounded-2xl animate-shimmer" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className="glass rounded-3xl p-10 text-center text-muted-foreground">
          Belum ada peringkat.
        </div>
      ) : (
        <ol className="space-y-2">
          {rows.map((r, i) => {
            const isMe = r.id === user?.id;
            return (
              <li
                key={r.id}
                className={`glass rounded-2xl p-3.5 flex items-center gap-3 transition ${
                  isMe ? "neon-border bg-white/[0.06]" : ""
                }`}
              >
                <RankBadge rank={i + 1} />
                <Avatar url={r.avatar_url} name={r.full_name ?? "?"} />
                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate text-sm">
                    {r.full_name ?? "Pengguna"}
                    {isMe && (
                      <span className="ml-2 text-[10px] uppercase tracking-wider text-[var(--neon)]">
                        kamu
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {maskEmail(r.email)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold tabular-nums text-sm">
                    {formatBytes(r.total_bytes)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    {r.file_count} file
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1)
    return (
      <div className="size-10 rounded-xl bg-gradient-to-br from-yellow-300 to-amber-500 flex items-center justify-center text-black shadow-lg">
        <Trophy className="size-5" />
      </div>
    );
  if (rank === 2)
    return (
      <div className="size-10 rounded-xl bg-gradient-to-br from-slate-200 to-slate-400 flex items-center justify-center text-black">
        <Medal className="size-5" />
      </div>
    );
  if (rank === 3)
    return (
      <div className="size-10 rounded-xl bg-gradient-to-br from-orange-300 to-orange-600 flex items-center justify-center text-black">
        <Award className="size-5" />
      </div>
    );
  return (
    <div className="size-10 rounded-xl glass-subtle flex items-center justify-center font-bold text-sm tabular-nums text-muted-foreground">
      {rank}
    </div>
  );
}

function Avatar({ url, name }: { url: string | null; name: string }) {
  const initial = name.trim()[0]?.toUpperCase() ?? "?";
  if (url) {
    return (
      <img
        src={url}
        alt=""
        loading="lazy"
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

export const Route = createFileRoute("/_app/leaderboard")({
  component: LeaderboardView,
});
