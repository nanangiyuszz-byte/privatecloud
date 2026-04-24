import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Camera, Loader2, Save, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
}

function ProfileView() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();
      if (data) {
        setProfile(data as Profile);
        setName(data.full_name ?? "");
        setBio(data.bio ?? "");
      }
    })();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: name, bio })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      toast.error("Gagal menyimpan", { description: error.message });
    } else {
      toast.success("Profil tersimpan");
      setProfile((p) => (p ? { ...p, full_name: name, bio } : p));
    }
  };

  const handleAvatar = async (file: File) => {
    if (!user) return;
    if (file.size > 3 * 1024 * 1024) {
      toast.error("Avatar maksimal 3MB");
      return;
    }
    setUploadingAvatar(true);
    const ext = file.name.split(".").pop();
    const path = `${user.id}/avatar-${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("avatars")
      .upload(path, file, { contentType: file.type, upsert: true });
    if (upErr) {
      toast.error("Gagal upload avatar");
      setUploadingAvatar(false);
      return;
    }
    const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
    const url = pub.publicUrl;
    const { error: dbErr } = await supabase
      .from("profiles")
      .update({ avatar_url: url })
      .eq("id", user.id);
    if (dbErr) {
      toast.error("Gagal memperbarui profil");
    } else {
      setProfile((p) => (p ? { ...p, avatar_url: url } : p));
      toast.success("Avatar diperbarui");
    }
    setUploadingAvatar(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          <span className="text-gradient">Profil</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Atur identitasmu di PrivatKeep.
        </p>
      </div>

      <div className="glass-strong rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="relative">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt=""
                width={112}
                height={112}
                className="size-28 rounded-3xl object-cover ring-2 ring-white/10"
              />
            ) : (
              <div className="size-28 rounded-3xl btn-neon flex items-center justify-center text-4xl font-bold">
                {(name || profile?.email || "?")[0]?.toUpperCase()}
              </div>
            )}
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute -bottom-1 -right-1 size-9 rounded-2xl glass-strong flex items-center justify-center hover:text-[var(--neon)] transition"
              aria-label="Ubah avatar"
            >
              {uploadingAvatar ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Camera className="size-4" />
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleAvatar(f);
                e.target.value = "";
              }}
            />
          </div>

          <p className="mt-4 text-xs text-muted-foreground inline-flex items-center gap-1.5">
            <Mail className="size-3" />
            {profile?.email ?? user?.email}
          </p>
        </div>

        <div className="mt-7 space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1.5">
              Nama lengkap
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Masukkan nama"
              className="w-full glass-subtle rounded-2xl px-4 py-3 text-sm outline-none focus:neon-border transition"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-1.5">
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Ceritakan sedikit tentangmu..."
              rows={4}
              maxLength={300}
              className="w-full glass-subtle rounded-2xl px-4 py-3 text-sm outline-none focus:neon-border transition resize-none"
            />
            <p className="text-[10px] text-muted-foreground mt-1 text-right tabular-nums">
              {bio.length}/300
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-neon w-full rounded-2xl py-3 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Simpan Perubahan
          </button>
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/_app/profile")({
  component: ProfileView,
});
