import { createFileRoute, Link, redirect, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ArrowLeft, Mail, Lock, User as UserIcon, Loader2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/login")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (session) throw redirect({ to: "/dashboard" });
  },
  component: LoginPage,
});

function LoginPage() {
  const { signInWithGoogle, signInWithEmail, signUpWithEmail } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogle = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (e) {
      toast.error("Gagal masuk dengan Google", {
        description: e instanceof Error ? e.message : "Coba lagi nanti.",
      });
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (mode === "signin") {
      const { error } = await signInWithEmail(email, password);
      if (error) toast.error("Gagal masuk", { description: error });
      else {
        toast.success("Berhasil masuk!");
        navigate({ to: "/dashboard" });
      }
    } else {
      if (!name.trim()) {
        toast.error("Nama wajib diisi");
        setLoading(false);
        return;
      }
      const { error } = await signUpWithEmail(email, password, name);
      if (error) toast.error("Gagal mendaftar", { description: error });
      else {
        toast.success("Akun berhasil dibuat!", {
          description: "Cek email untuk verifikasi jika diperlukan.",
        });
        navigate({ to: "/dashboard" });
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-10">
      <Link
        to="/"
        className="absolute top-5 left-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition"
      >
        <ArrowLeft className="size-4" /> Kembali
      </Link>

      <div className="glass-strong rounded-3xl p-7 sm:p-9 w-full max-w-md animate-fade-up">
        <div className="flex flex-col items-center text-center mb-7">
          <Logo size={56} pulse />
          <h1 className="mt-4 text-2xl font-bold tracking-tight">
            {mode === "signin" ? "Selamat Datang" : "Buat Akun"}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {mode === "signin"
              ? "Masuk untuk mengakses penyimpananmu"
              : "Daftar dan mulai simpan dengan aman"}
          </p>
        </div>

        <button
          onClick={handleGoogle}
          disabled={googleLoading}
          className="w-full glass rounded-2xl py-3 px-4 flex items-center justify-center gap-3 font-medium hover:bg-white/[0.08] transition disabled:opacity-50"
        >
          {googleLoading ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <GoogleIcon />
          )}
          Masuk dengan Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <div className="flex-1 h-px bg-border" />
          atau dengan email
          <div className="flex-1 h-px bg-border" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "signup" && (
            <Field
              icon={<UserIcon className="size-4" />}
              type="text"
              placeholder="Nama lengkap"
              value={name}
              onChange={setName}
            />
          )}
          <Field
            icon={<Mail className="size-4" />}
            type="email"
            placeholder="Email"
            value={email}
            onChange={setEmail}
            required
          />
          <Field
            icon={<Lock className="size-4" />}
            type="password"
            placeholder="Password (min. 6 karakter)"
            value={password}
            onChange={setPassword}
            required
            minLength={6}
          />

          <button
            type="submit"
            disabled={loading}
            className="btn-neon w-full rounded-2xl py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {mode === "signin" ? "Masuk" : "Daftar"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          {mode === "signin" ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
          <button
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            className="text-[var(--neon)] hover:underline font-medium"
          >
            {mode === "signin" ? "Daftar di sini" : "Masuk"}
          </button>
        </p>
      </div>
    </div>
  );
}

function Field({
  icon,
  type,
  placeholder,
  value,
  onChange,
  required,
  minLength,
}: {
  icon: React.ReactNode;
  type: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <div className="glass-subtle rounded-2xl flex items-center gap-3 px-4 py-3 focus-within:neon-border transition">
      <span className="text-muted-foreground">{icon}</span>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        minLength={minLength}
        className="bg-transparent flex-1 outline-none text-sm placeholder:text-muted-foreground"
      />
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.4-1.6 4.1-5.5 4.1-3.3 0-6-2.7-6-6.2 0-3.4 2.7-6.2 6-6.2 1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 2.9 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z"
      />
      <path
        fill="#FBBC05"
        d="M3.9 7.6l3.2 2.4C8 8 9.9 6.7 12 6.7c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 2.9 14.7 2 12 2 8.1 2 4.7 4.2 3 7.4l.9.2z"
      />
      <path
        fill="#4285F4"
        d="M21.6 12.2c0-.7-.1-1.2-.2-1.7H12v3.9h5.5c-.2 1.4-1.1 2.6-2.4 3.4l3.7 2.9c2.2-2 3.4-5 3.4-8.5z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 5-.9 6.7-2.4l-3.7-2.9c-1 .7-2.3 1.2-3 1.2-3.9 0-5.3-2.7-5.5-4.1L3.5 16.4C5.2 19.6 8.4 22 12 22z"
      />
    </svg>
  );
}
