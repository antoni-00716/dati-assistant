'use client';

import { useEffect, useRef } from 'react';

export default function DataVortex() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let time = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      time += 0.01;

      // 外层光点轨道旋转
      const outerRadius = Math.min(w, h) * 0.42;
      const orbitCount = 3;
      const dotsPerOrbit = 8;

      for (let o = 0; o < orbitCount; o++) {
        const orbitPhase = (o / orbitCount) * Math.PI * 2;
        const orbitRadius = outerRadius * (0.6 + o * 0.15);

        for (let d = 0; d < dotsPerOrbit; d++) {
          const dotPhase = (d / dotsPerOrbit) * Math.PI * 2;
          const angle = dotPhase + time * (0.3 + o * 0.1) + orbitPhase;
          const x = w / 2 + Math.cos(angle) * orbitRadius;
          const y = h / 2 + Math.sin(angle) * orbitRadius;
          const size = 2 + Math.sin(time * 2 + d) * 0.5;
          const alpha = 0.3 + Math.sin(time * 2 + d + o) * 0.2;

          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(0, 229, 255, ${alpha})`;
          ctx.fill();
        }
      }

      // 内层脉冲
      const innerRadius = Math.min(w, h) * 0.15;
      const pulseRadius = innerRadius * (1 + Math.sin(time * 2) * 0.3);
      const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, pulseRadius);
      gradient.addColorStop(0, 'rgba(0, 229, 255, 0.8)');
      gradient.addColorStop(0.5, 'rgba(0, 229, 255, 0.2)');
      gradient.addColorStop(1, 'rgba(0, 229, 255, 0)');

      ctx.beginPath();
      ctx.arc(w / 2, h / 2, pulseRadius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // 中心亮点
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#00E5FF';
      ctx.fill();

      animationId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%' }}
      className="absolute inset-0"
    />
  );
}
