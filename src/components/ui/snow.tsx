import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

type SnowProps = {
  className?: string;
  /** Classes du canvas : `text-*` choisit la couleur des flocons. */
  canvasClassName?: string;
  /** Quantité de flocons (1 = normale). */
  density?: number;
  /** Flou des flocons, de 0 (nets) à 1 (très doux). */
  softness?: number;
  /** Vitesse de chute (1 = normale). */
  speed?: number;
  children?: ReactNode;
};

// Neige en fond, dessinée sur un canvas. La couleur suit la classe `text-*` du canvas.
export function Snow({
  className,
  canvasClassName,
  density = 1,
  softness = 0.5,
  speed = 1,
  children,
}: SnowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    // Un seul flocon pré-dessiné, réutilisé à toutes les tailles.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const brush = sprite.getContext("2d");
    if (!brush) return;
    const gradient = brush.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(Math.max(0, 0.95 - softness), "rgba(0,0,0,1)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 64, 64);
    brush.globalCompositeOperation = "source-in";
    const tint = () => {
      brush.fillStyle = getComputedStyle(canvas).color;
      brush.fillRect(0, 0, 64, 64);
    };
    tint();

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let flakes: { x: number; y: number; near: number; phase: number }[] = [];
    let frame = 0;
    let last = 0;

    const draw = (time: number) => {
      const seconds = Math.min((time - last) / 1000, 0.05);
      last = time;
      ctx.clearRect(0, 0, width, height);
      for (const flake of flakes) {
        const size = 3 + flake.near * 8;
        flake.y += (18 + flake.near * 42) * speed * seconds;
        if (flake.y > height + size) {
          flake.y = -size;
          flake.x = Math.random() * width;
        }
        const sway = Math.sin(time / 1400 + flake.phase) * (6 + flake.near * 14);
        ctx.globalAlpha = 0.18 + flake.near * 0.3;
        ctx.drawImage(sprite, flake.x + sway, flake.y, size, size);
      }
    };

    const loop = (time: number) => {
      draw(time);
      frame = requestAnimationFrame(loop);
    };

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.round(((width * height) / 9000) * density);
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        near: Math.random() ** 2,
        phase: Math.random() * Math.PI * 2,
      }));
      draw(last);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const themeObserver = new MutationObserver(() => {
      tint();
      draw(last);
    });
    themeObserver.observe(document.documentElement, { attributeFilter: ["class"] });
    if (!still) frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      themeObserver.disconnect();
    };
  }, [density, softness, speed]);

  return (
    <div className={cn("relative isolate overflow-hidden", className)}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 h-full w-full text-primary",
          canvasClassName,
        )}
      />
      {children}
    </div>
  );
}
