import { useEffect, useState, type ChangeEvent, type DragEvent } from "react";
import { toast } from "sonner";
import {
  Upload,
  Image as ImageIcon,
  Film,
  FileText,
  Trash2,
  Download,
  X,
  Loader2,
  HardDrive,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { categorizeFile, formatBytes } from "@/lib/format";

type Category = "all" | "photo" | "video" | "document";

interface FileRow {
  id: string;
  user_id: string;
  name: string;
  storage_path: string;
  mime_type: string;
  size_bytes: number;
  category: "photo" | "video" | "document" | "other";
  created_at: string;
}

interface FileWithUrl extends FileRow {
  url: string;
}

export function DashboardView() {
  const { user } = useAuth();
  const [files, setFiles] = useState<FileWithUrl[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Category>("all");
  const [uploads, setUploads] = useState<Record<string, number>>({});
  const [preview, setPreview] = useState<FileWithUrl | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<FileWithUrl | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const userId = user?.id;

  const loadFiles = async () => {
    if (!userId) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("files")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Gagal memuat file", { description: error.message });
      setLoading(false);
      return;
    }

    const rows = (data ?? []) as FileRow[];
    const withUrls: FileWithUrl[] = await Promise.all(
      rows.map(async (f) => {
        const { data: signed } = await supabase.storage
          .from("user-files")
          .createSignedUrl(f.storage_path, 3600);
        return { ...f, url: signed?.signedUrl ?? "" };
      }),
    );
    setFiles(withUrls);
    setLoading(false);
  };

  useEffect(() => {
    loadFiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList || !userId) return;
    const items = Array.from(fileList);

    for (const f of items) {
      if (f.size > 50 * 1024 * 1024) {
        toast.error(`${f.name} melebihi 50MB`);
        continue;
      }
      const ext = f.name.includes(".") ? f.name.split(".").pop() : "";
      const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext ? "." + ext : ""}`;
      const path = `${userId}/${safeName}`;
      const id = `${Date.now()}-${f.name}`;

      setUploads((u) => ({ ...u, [id]: 5 }));

      // Simulated progress
      const interval = setInterval(() => {
        setUploads((u) => {
          const cur = u[id] ?? 0;
          if (cur >= 90) return u;
          return { ...u, [id]: cur + Math.random() * 15 };
        });
      }, 200);

      const { error: upErr } = await supabase.storage
        .from("user-files")
        .upload(path, f, { contentType: f.type, upsert: false });

      clearInterval(interval);

      if (upErr) {
        toast.error(`Gagal upload ${f.name}`, { description: upErr.message });
        setUploads((u) => {
          const { [id]: _, ...rest } = u;
          return rest;
        });
        continue;
      }

      const category = categorizeFile(f.type);
      const { error: dbErr } = await supabase.from("files").insert({
        user_id: userId,
        name: f.name,
        storage_path: path,
        mime_type: f.type || "application/octet-stream",
        size_bytes: f.size,
        category,
      });

      setUploads((u) => ({ ...u, [id]: 100 }));
      setTimeout(() => {
        setUploads((u) => {
          const { [id]: _, ...rest } = u;
          return rest;
        });
      }, 600);

      if (dbErr) {
        toast.error(`Gagal menyimpan metadata ${f.name}`);
      } else {
        toast.success(`${f.name} berhasil diunggah`);
      }
    }

    await loadFiles();
  };

  const handleDelete = async (file: FileWithUrl) => {
    setConfirmDelete(null);
    const { error: storErr } = await supabase.storage
      .from("user-files")
      .remove([file.storage_path]);
    if (storErr) {
      toast.error("Gagal menghapus file di storage");
      return;
    }
    const { error: dbErr } = await supabase.from("files").delete().eq("id", file.id);
    if (dbErr) {
      toast.error("Gagal menghapus metadata");
      return;
    }
    toast.success(`${file.name} dihapus`);
    setFiles((fs) => fs.filter((f) => f.id !== file.id));
  };

  const handleDownload = async (file: FileWithUrl) => {
    try {
      const res = await fetch(file.url);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Gagal mengunduh file");
    }
  };

  const filtered = tab === "all" ? files : files.filter((f) => f.category === tab);
  const totalBytes = files.reduce((s, f) => s + f.size_bytes, 0);

  const onDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setDragOver(false);
    handleUpload(e.dataTransfer.files);
  };

  const onSelect = (e: ChangeEvent<HTMLInputElement>) => {
    handleUpload(e.target.files);
    e.target.value = "";
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            <span className="text-gradient">Dashboard</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Kelola file pribadimu dengan aman.
          </p>
        </div>
        <div className="glass rounded-2xl px-4 py-2.5 flex items-center gap-2.5">
          <HardDrive className="size-4 text-[var(--neon)]" />
          <div className="text-sm">
            <span className="font-semibold tabular-nums">{formatBytes(totalBytes)}</span>
            <span className="text-muted-foreground"> · {files.length} file</span>
          </div>
        </div>
      </div>

      {/* Upload zone */}
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`block glass rounded-3xl p-6 sm:p-8 cursor-pointer text-center transition-all ${
          dragOver ? "neon-border bg-white/[0.08]" : "hover:bg-white/[0.05]"
        }`}
      >
        <input type="file" multiple className="hidden" onChange={onSelect} />
        <div className="flex flex-col items-center gap-3">
          <div className="size-14 rounded-2xl btn-neon flex items-center justify-center">
            <Upload className="size-6" />
          </div>
          <div>
            <p className="font-semibold">Klik atau seret file ke sini</p>
            <p className="text-xs text-muted-foreground mt-1">
              Foto, video, atau dokumen · maksimal 50MB per file
            </p>
          </div>
        </div>

        {Object.entries(uploads).length > 0 && (
          <div className="mt-5 space-y-2 text-left">
            {Object.entries(uploads).map(([id, pct]) => (
              <div key={id} className="glass-subtle rounded-xl p-3">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="truncate">{id.split("-").slice(1).join("-")}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {Math.round(pct)}%
                  </span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full neon-progress transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </label>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide -mx-4 px-4">
        {(
          [
            { id: "all", label: "Semua", icon: Sparkles },
            { id: "photo", label: "Foto", icon: ImageIcon },
            { id: "video", label: "Video", icon: Film },
            { id: "document", label: "Dokumen", icon: FileText },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition ${
              tab === t.id
                ? "btn-neon"
                : "glass text-muted-foreground hover:text-foreground"
            }`}
          >
            <t.icon className="size-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-square glass rounded-2xl animate-shimmer" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass rounded-3xl p-12 text-center">
          <p className="text-muted-foreground">Belum ada file di kategori ini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {filtered.map((f) => (
            <FileCard
              key={f.id}
              file={f}
              onOpen={() => setPreview(f)}
              onDelete={() => setConfirmDelete(f)}
              onDownload={() => handleDownload(f)}
            />
          ))}
        </div>
      )}

      {/* Lightbox / Preview */}
      {preview && <PreviewModal file={preview} onClose={() => setPreview(null)} onDownload={() => handleDownload(preview)} />}

      {/* Delete confirmation */}
      {confirmDelete && (
        <ConfirmModal
          title="Hapus file?"
          description={`"${confirmDelete.name}" akan dihapus permanen dan tidak dapat dipulihkan.`}
          confirmLabel="Hapus"
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => handleDelete(confirmDelete)}
        />
      )}
    </div>
  );
}

function FileCard({
  file,
  onOpen,
  onDelete,
  onDownload,
}: {
  file: FileWithUrl;
  onOpen: () => void;
  onDelete: () => void;
  onDownload: () => void;
}) {
  const isImage = file.category === "photo";
  const isVideo = file.category === "video";

  return (
    <div className="group glass rounded-2xl overflow-hidden relative">
      <button
        onClick={onOpen}
        className="aspect-square w-full bg-black/30 flex items-center justify-center relative overflow-hidden"
      >
        {isImage && file.url ? (
          <img
            src={file.url}
            alt={file.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : isVideo && file.url ? (
          <>
            <video
              src={file.url}
              className="w-full h-full object-cover"
              preload="metadata"
              muted
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <Film className="size-10 text-white drop-shadow-lg" />
            </div>
          </>
        ) : (
          <FileText className="size-12 text-muted-foreground" />
        )}
      </button>
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition">
        <button
          onClick={onDownload}
          className="size-8 rounded-lg glass-strong flex items-center justify-center hover:text-[var(--neon)]"
          aria-label="Unduh"
        >
          <Download className="size-3.5" />
        </button>
        <button
          onClick={onDelete}
          className="size-8 rounded-lg glass-strong flex items-center justify-center hover:text-destructive"
          aria-label="Hapus"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
      <div className="p-2.5">
        <p className="text-xs font-medium truncate" title={file.name}>
          {file.name}
        </p>
        <p className="text-[10px] text-muted-foreground tabular-nums">
          {formatBytes(file.size_bytes)}
        </p>
      </div>
    </div>
  );
}

function PreviewModal({
  file,
  onClose,
  onDownload,
}: {
  file: FileWithUrl;
  onClose: () => void;
  onDownload: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-up">
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative glass-strong rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="min-w-0 flex-1">
            <p className="font-medium truncate">{file.name}</p>
            <p className="text-xs text-muted-foreground">{formatBytes(file.size_bytes)}</p>
          </div>
          <div className="flex gap-2 ml-3">
            <button
              onClick={onDownload}
              className="size-9 rounded-xl glass flex items-center justify-center hover:text-[var(--neon)]"
              aria-label="Unduh"
            >
              <Download className="size-4" />
            </button>
            <button
              onClick={onClose}
              className="size-9 rounded-xl glass flex items-center justify-center"
              aria-label="Tutup"
            >
              <X className="size-4" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-black/40 flex items-center justify-center min-h-[300px]">
          {file.category === "photo" ? (
            <img src={file.url} alt={file.name} className="max-w-full max-h-[75vh] object-contain" />
          ) : file.category === "video" ? (
            <video src={file.url} controls autoPlay className="max-w-full max-h-[75vh]" />
          ) : file.mime_type === "application/pdf" ? (
            <iframe
              src={file.url}
              title={file.name}
              className="w-full h-[75vh] bg-white"
            />
          ) : (
            <div className="text-center p-10 text-muted-foreground">
              <FileText className="size-16 mx-auto mb-3" />
              <p>Pratinjau tidak tersedia. Unduh untuk melihat.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ConfirmModal({
  title,
  description,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-up">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onCancel} />
      <div className="relative glass-strong rounded-3xl p-6 max-w-sm w-full">
        <div className="size-12 rounded-2xl bg-destructive/10 flex items-center justify-center mb-4">
          <Trash2 className="size-5 text-destructive" />
        </div>
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
        <div className="mt-6 flex gap-2">
          <button
            onClick={onCancel}
            className="flex-1 glass rounded-xl py-2.5 text-sm font-medium hover:bg-white/[0.08] transition"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 rounded-xl py-2.5 text-sm font-semibold bg-destructive text-destructive-foreground hover:bg-destructive/90 transition"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/_app/dashboard")({
  component: DashboardView,
});
