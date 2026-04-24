import { Heart, MessageCircle } from "lucide-react";

export function ExternalHub() {
  return (
    <div className="fixed bottom-5 right-4 z-40 flex flex-col gap-2.5">
      <a
        href="https://saweria.co/MASVABYY"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Dukung Project"
        className="group glass-strong flex size-12 items-center justify-center rounded-full transition-all hover:scale-110 hover:neon-border"
        title="Dukung Project"
      >
        <Heart className="size-5 text-rose-400 group-hover:fill-rose-400 transition-all" />
      </a>
      <a
        href="https://whatsapp.com/channel/0029VbBsAy17T8bbFQZ9y410"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Gabung Saluran WhatsApp"
        className="group glass-strong flex size-12 items-center justify-center rounded-full transition-all hover:scale-110 hover:neon-border"
        title="Gabung Saluran WhatsApp"
      >
        <MessageCircle className="size-5 text-emerald-400 group-hover:fill-emerald-400/20 transition-all" />
      </a>
    </div>
  );
}
