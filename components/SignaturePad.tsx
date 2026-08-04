"use client";

import { useEffect, useRef, useState } from "react";

export default function SignaturePad({
  typedName,
  onChange,
}: {
  typedName: string;
  onChange: (dataUrl: string | null) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const hasInk = useRef(false);
  const [isEmpty, setIsEmpty] = useState(true);

  const inkColor = () =>
    getComputedStyle(document.documentElement)
      .getPropertyValue("--color-white")
      .trim() || "#ffffff";

  const setupCanvas = (canvas: HTMLCanvasElement) => {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = inkColor();
    ctx.fillStyle = inkColor();
  };

  const reset = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setupCanvas(canvas);
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    hasInk.current = false;
    setIsEmpty(true);
    onChange(null);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setupCanvas(canvas);
    // On resize/rotation the bitmap and CSS size fall out of sync, which
    // would offset every stroke — reset the pad instead of drawing garbage.
    let lastWidth = canvas.getBoundingClientRect().width;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width ?? lastWidth;
      if (Math.abs(w - lastWidth) > 1) {
        lastWidth = w;
        reset();
      }
    });
    ro.observe(canvas);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markInk = () => {
    if (!hasInk.current) {
      hasInk.current = true;
      setIsEmpty(false);
    }
  };

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const ctx = e.currentTarget.getContext("2d");
    if (!ctx) return;
    // Pick up the current theme's ink color for this stroke.
    ctx.strokeStyle = inkColor();
    ctx.fillStyle = inkColor();
    const { x, y } = pos(e);
    // Draw a dot immediately so single taps (dotting an "i") register.
    ctx.beginPath();
    ctx.arc(x, y, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y);
    markInk();
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = e.currentTarget.getContext("2d");
    if (!ctx) return;
    const { x, y } = pos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    markInk();
  };

  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    const canvas = canvasRef.current;
    if (canvas && hasInk.current) onChange(canvas.toDataURL("image/png"));
  };

  // Keyboard-accessible fallback: render the typed name as a signature.
  const adoptTypedName = () => {
    const canvas = canvasRef.current;
    if (!canvas || typedName.trim().length < 2) return;
    setupCanvas(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let size = 44;
    do {
      ctx.font = `italic ${size}px "Snell Roundhand", "Brush Script MT", "Segoe Script", cursive`;
      size -= 2;
    } while (size > 16 && ctx.measureText(typedName).width > rect.width - 40);
    ctx.fillText(typedName, 20, rect.height / 2 + size / 3);
    hasInk.current = true;
    setIsEmpty(false);
    onChange(canvas.toDataURL("image/png"));
  };

  return (
    <div>
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="h-40 w-full touch-none rounded-xl border border-white/15 bg-white/5"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
          aria-label="Signature area — draw your signature"
        />
        {isEmpty && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center px-4 text-center text-sm text-white/35">
            Sign here with your finger, stylus, or mouse
          </span>
        )}
      </div>
      <div className="mt-2 flex items-center gap-4">
        <button
          type="button"
          onClick={reset}
          className="text-xs font-medium text-white/50 underline-offset-2 hover:text-white hover:underline"
        >
          Clear signature
        </button>
        <button
          type="button"
          onClick={adoptTypedName}
          disabled={typedName.trim().length < 2}
          className="text-xs font-medium text-white/50 underline-offset-2 hover:text-white hover:underline disabled:cursor-not-allowed disabled:opacity-40"
          title={
            typedName.trim().length < 2
              ? "Enter your full name above first"
              : "Use your typed name as your signature"
          }
        >
          Use my typed name instead
        </button>
      </div>
    </div>
  );
}
