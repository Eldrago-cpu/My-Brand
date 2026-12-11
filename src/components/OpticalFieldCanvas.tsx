import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../hooks/useReducedMotion';

interface NodePoint {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  radius: number;
}

interface PulseWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface OpticalFieldCanvasProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  pulseQueueRef: React.MutableRefObject<Array<{ x: number; y: number }>>;
  wakeRef: React.MutableRefObject<(() => void) | null>;
}

export function OpticalFieldCanvas({
  pointerRef,
  pulseQueueRef,
  wakeRef,
}: OpticalFieldCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    let nodes: NodePoint[] = [];
    let edges: Array<[number, number]> = [];
    const pulses: PulseWave[] = [];
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let rafId = 0;
    let running = false;
    let lastTime = performance.now();

    const buildLattice = () => {
      cols = width >= 1100 ? 11 : width >= 640 ? 7 : 5;
      rows = width >= 900 ? 6 : 5;
      const padX = width * 0.04;
      const padY = height * 0.08;
      const stepX = (width - padX * 2) / Math.max(1, cols - 1);
      const stepY = (height - padY * 2) / Math.max(1, rows - 1);

      nodes = [];
      edges = [];

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const offsetX = r % 2 === 1 ? stepX * 0.2 : 0;
          const baseX = padX + c * stepX + offsetX;
          const baseY = padY + r * stepY;
          nodes.push({
            baseX,
            baseY,
            x: baseX,
            y: baseY,
            radius: (r + c) % 3 === 0 ? 2.1 : 1.35,
          });
        }
      }

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const idx = r * cols + c;
          if (c + 1 < cols) edges.push([idx, idx + 1]);
          if (r + 1 < rows) {
            edges.push([idx, (r + 1) * cols + c]);
            if (c + 1 < cols && (r + c) % 2 === 0) {
              edges.push([idx, (r + 1) * cols + (c + 1)]);
            }
          }
        }
      }
    };

    const drawFrame = (dt: number): boolean => {
      ctx.clearRect(0, 0, width, height);

      while (pulseQueueRef.current.length > 0) {
        const next = pulseQueueRef.current.shift();
        if (next) {
          pulses.push({
            x: next.x,
            y: next.y,
            radius: 16,
            maxRadius: Math.max(width, height) * 0.45,
            alpha: 0.6,
          });
        }
      }

      const pointer = pointerRef.current;
      const targetX = pointer.active ? pointer.x : width * 0.68;
      const targetY = pointer.active ? pointer.y : height * 0.36;

      const lerpFactor = prefersReducedMotion ? 1 : Math.min(1, dt * 10);
      smoothPointerX += (targetX - smoothPointerX) * lerpFactor;
      smoothPointerY += (targetY - smoothPointerY) * lerpFactor;

      // Daylight Sky Blue focal atmosphere around pointer
      const glow = ctx.createRadialGradient(
        smoothPointerX,
        smoothPointerY,
        0,
        smoothPointerX,
        smoothPointerY,
        Math.min(width, 460),
      );
      glow.addColorStop(
        0,
        pointer.active ? 'rgba(56, 189, 248, 0.24)' : 'rgba(56, 189, 248, 0.16)',
      );
      glow.addColorStop(0.55, 'rgba(14, 165, 233, 0.06)');
      glow.addColorStop(1, 'rgba(247, 250, 253, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Kinetic click pulse waves (crisp sky blue outer ring + small scarlet red inner pulse)
      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        p.radius += dt * 480;
        p.alpha = Math.max(0, 0.6 * (1 - p.radius / p.maxRadius));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(2, 132, 199, ${p.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();

        if (p.radius < 150) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 0.62, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(230, 50, 40, ${(p.alpha * 0.75).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        if (p.radius >= p.maxRadius) {
          pulses.splice(i, 1);
        }
      }

      // Magnetic optical pull toward pointer
      const influenceRadius = 260;
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        let nx = n.baseX;
        let ny = n.baseY;

        const dx = smoothPointerX - nx;
        const dy = smoothPointerY - ny;
        const dist = Math.hypot(dx, dy);

        if (dist > 1 && dist < influenceRadius) {
          const force = (1 - dist / influenceRadius) * 28;
          nx += (dx / dist) * force;
          ny += (dy / dist) * force;
        }

        for (let j = 0; j < pulses.length; j += 1) {
          const p = pulses[j];
          const pdx = nx - p.x;
          const pdy = ny - p.y;
          const pdist = Math.hypot(pdx, pdy);
          const ringDelta = Math.abs(pdist - p.radius);
          if (ringDelta < 48 && pdist > 1) {
            const waveForce = (1 - ringDelta / 48) * 18 * p.alpha;
            nx += (pdx / pdist) * waveForce;
            ny += (pdy / pdist) * waveForce;
          }
        }

        n.x = nx;
        n.y = ny;
      }

      // Batched ambient sky edges
      ctx.beginPath();
      for (let i = 0; i < edges.length; i += 1) {
        const [ia, ib] = edges[i];
        const a = nodes[ia];
        const b = nodes[ib];
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.13)';
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Batched vivid sky-blue edges near pointer
      ctx.beginPath();
      for (let i = 0; i < edges.length; i += 1) {
        const [ia, ib] = edges[i];
        const a = nodes[ia];
        const b = nodes[ib];
        const midX = (a.x + b.x) * 0.5;
        const midY = (a.y + b.y) * 0.5;
        if (Math.hypot(midX - smoothPointerX, midY - smoothPointerY) < 250) {
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
      }
      ctx.strokeStyle = 'rgba(2, 132, 199, 0.42)';
      ctx.lineWidth = 1.15;
      ctx.stroke();

      // Ambient nodes
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        if (Math.hypot(n.x - smoothPointerX, n.y - smoothPointerY) >= 240) {
          ctx.moveTo(n.x + n.radius, n.y);
          ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        }
      }
      ctx.fillStyle = 'rgba(2, 132, 199, 0.26)';
      ctx.fill();

      // Active sky-blue nodes near pointer
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        const d = Math.hypot(n.x - smoothPointerX, n.y - smoothPointerY);
        if (d < 240) {
          const r = n.radius + (1 - d / 240) * 1.6;
          ctx.moveTo(n.x + r, n.y);
          ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        }
      }
      ctx.fillStyle = 'rgba(2, 132, 199, 0.82)';
      ctx.fill();

      // Precision cinema optical reticle tracking active pointer (sky ring + tiny scarlet center tick)
      if (pointer.active && !prefersReducedMotion) {
        ctx.save();
        ctx.translate(smoothPointerX, smoothPointerY);
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.5)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.moveTo(-34, 0);
        ctx.lineTo(-29, 0);
        ctx.moveTo(29, 0);
        ctx.lineTo(34, 0);
        ctx.moveTo(0, -34);
        ctx.lineTo(0, -29);
        ctx.moveTo(0, 29);
        ctx.lineTo(0, 34);
        ctx.stroke();

        ctx.fillStyle = 'rgba(230, 50, 40, 0.85)';
        ctx.fillRect(-1.5, -1.5, 3, 3);
        ctx.restore();
      }

      const pointerSettled = Math.hypot(targetX - smoothPointerX, targetY - smoothPointerY) < 0.6;
      return !prefersReducedMotion && (!pointerSettled || pulses.length > 0);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const shouldContinue = drawFrame(dt);
      if (shouldContinue) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const wake = () => {
      if (prefersReducedMotion) {
        drawFrame(0.016);
        return;
      }
      if (!running) {
        running = true;
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      smoothPointerX = width * 0.68;
      smoothPointerY = height * 0.36;
      buildLattice();
      drawFrame(0.016);
    };

    wakeRef.current = wake;
    resize();

    let resizeRaf = 0;
    const scheduleResize = () => {
      if (resizeRaf) return;
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = 0;
        resize();
      });
    };

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(scheduleResize);
      observer.observe(canvas);
    } else {
      window.addEventListener('resize', scheduleResize);
    }

    return () => {
      wakeRef.current = null;
      window.cancelAnimationFrame(rafId);
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      observer?.disconnect();
      window.removeEventListener('resize', scheduleResize);
    };
  }, [prefersReducedMotion, pointerRef, pulseQueueRef, wakeRef]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="hero-optical-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
