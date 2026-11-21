"use client";

import React, { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
  pulseSpeed: number;
  angle: number;
  spinSpeed: number;
  type: "glow" | "petal";
  color: string;
}

export default function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    // Keep particle count mobile-friendly for 60fps
    const isMobile = width < 768;
    const count = isMobile ? 28 : 48;

    const colors = [
      "rgba(212, 175, 55, 0.55)",  // Champagne gold glow
      "rgba(158, 184, 160, 0.45)", // Soft sage leaf
      "rgba(243, 229, 171, 0.65)", // Warm light
      "rgba(255, 252, 245, 0.7)",  // Ivory petal
    ];

    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const isPetal = i % 3 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size: isPetal ? Math.random() * 6 + 4 : Math.random() * 3 + 1.5,
        speedX: (Math.random() - 0.5) * 0.35,
        speedY: isPetal ? Math.random() * 0.45 + 0.15 : (Math.random() - 0.5) * 0.25 - 0.1,
        opacity: Math.random() * 0.65 + 0.2,
        pulseSpeed: Math.random() * 0.015 + 0.005,
        angle: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 0.015,
        type: isPetal ? "petal" : "glow",
        color: colors[i % colors.length],
      };
    });

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.speedX + Math.sin(p.angle) * 0.15;
        p.y += p.speedY;
        p.angle += p.spinSpeed;
        p.opacity += Math.sin(p.angle * 2) * p.pulseSpeed;
        p.opacity = Math.max(0.15, Math.min(0.8, p.opacity));

        if (p.y > height + 20) p.y = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.x < -20) p.x = width + 20;

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);

        if (p.type === "glow") {
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 3);
          grad.addColorStop(0, "rgba(212, 175, 55, 0.9)");
          grad.addColorStop(0.5, p.color);
          grad.addColorStop(1, "rgba(212, 175, 55, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Botanical leaf / petal silhouette
          ctx.rotate(p.angle);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-10"
      aria-hidden="true"
    />
  );
}

