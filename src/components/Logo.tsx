import { useEffect, useState } from "react";
import logo from "@/assets/logo.png";

interface LogoProps {
  size?: number;
  pulse?: boolean;
  className?: string;
}

export function Logo({ size = 48, pulse = false, className = "" }: LogoProps) {
  return (
    <img
      src={logo}
      alt="PrivatKeep"
      width={size}
      height={size}
      className={`${pulse ? "animate-pulse-glow" : ""} ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

interface LoadingScreenProps {
  onDone?: () => void;
  duration?: number;
}

export function LoadingScreen({ onDone, duration = 1800 }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / duration) * 100);
      setProgress(pct);
      if (pct < 100) requestAnimationFrame(tick);
      else {
        setExiting(true);
        setTimeout(() => onDone?.(), 450);
      }
    };
    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [duration, onDone]);

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center transition-opacity duration-500 ${
        exiting ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{
        background:
          "radial-gradient(ellipse at center, oklch(0.16 0.05 270) 0%, oklch(0.08 0.03 270) 100%)",
      }}
    >
      <Logo size={96} pulse />
      <h1 className="mt-6 text-2xl font-semibold tracking-tight text-gradient-glow">
        PrivatKeep
      </h1>
      <p className="mt-1 text-xs text-muted-foreground tracking-widest uppercase">
        Smart Storage
      </p>

      <div className="mt-10 h-[3px] w-56 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full neon-progress transition-[width] duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="mt-3 text-[11px] text-muted-foreground tabular-nums">
        {Math.round(progress)}%
      </span>
    </div>
  );
}
