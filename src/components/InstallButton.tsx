import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferredPromptGlobal: BIPEvent | null = null;

export function usePWAInstall() {
  const [available, setAvailable] = useState(!!deferredPromptGlobal);
  const [installed, setInstalled] = useState(
    typeof window !== "undefined" &&
      window.matchMedia("(display-mode: standalone)").matches,
  );

  useEffect(() => {
    const onBIP = (e: Event) => {
      e.preventDefault();
      deferredPromptGlobal = e as BIPEvent;
      setAvailable(true);
    };
    const onInstalled = () => {
      setInstalled(true);
      setAvailable(false);
      deferredPromptGlobal = null;
    };
    window.addEventListener("beforeinstallprompt", onBIP);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBIP);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPromptGlobal) return;
    await deferredPromptGlobal.prompt();
    await deferredPromptGlobal.userChoice;
    deferredPromptGlobal = null;
    setAvailable(false);
  };

  return { available, installed, install };
}

export function InstallButton({ variant = "default" }: { variant?: "default" | "ghost" }) {
  const { available, installed, install } = usePWAInstall();
  if (installed || !available) return null;

  return (
    <Button
      onClick={install}
      variant={variant === "ghost" ? "ghost" : "default"}
      className={
        variant === "default"
          ? "btn-neon font-medium gap-2 rounded-full"
          : "gap-2 rounded-full text-foreground/80 hover:text-foreground"
      }
      size="sm"
    >
      <Download className="size-4" />
      Instal Aplikasi
    </Button>
  );
}
