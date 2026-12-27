import React, { useEffect, useImperativeHandle, useRef } from 'react';

export interface FireworksCanvasHandle {
  launchBurst: (clientX?: number, clientY?: number) => void;
  launchVolley: (count?: number) => void;
}

interface FireworksCanvasProps {
  active?: boolean;
  autoLaunch?: boolean;
  /** Transparent overlay mode (no sky gradient or mountains) for dashboard milestones */
  overlayOnly?: boolean;
  className?: string;
}

interface Point {
  x: number;
  y: number;
}

interface Rocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  grand: boolean;
  trail: Point[];
}

interface Ray {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  drag: number;
  gravity: number;
  width: number;
  maxHistory: number;
  history: Point[];
  /** 0 = classic white->gold->amber, 1 = deep amber-gold inner shell */
  tint: number;
}

interface Bloom {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  decay: number;
}

interface SmokeCloud {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  decay: number;
}

interface Firefly {
  x: number; // normalized 0..1
  yOffset: number; // px above bottom ridge
  vx: number;
  phase: number;
  size: number;
}

// Compute smooth rolling mountain ridge Y position
function ridgeY(x: number, w: number, h: number, layer: 'back' | 'front'): number {
  const t = x / Math.max(1, w);
  if (layer === 'back') {
    const base = h * 0.885;
    return (
      base -
      Math.sin(t * Math.PI * 1.15 - 0.25) * h * 0.042 -
      Math.sin(t * Math.PI * 3.1 + 0.9) * h * 0.018 -
      Math.cos(t * Math.PI * 5.2 + 0.2) * h * 0.008
    );
  }
  const base = h * 0.935;
  return (
    base -
    Math.sin(t * Math.PI * 1.65 + 1.2) * h * 0.032 -
    Math.sin(t * Math.PI * 4.2 + 0.4) * h * 0.014 -
    Math.cos(t * Math.PI * 6.8 + 1.9) * h * 0.006
  );
}

export const FireworksCanvas = React.forwardRef<FireworksCanvasHandle, FireworksCanvasProps>(
  ({ active = true, autoLaunch = true, overlayOnly = false, className = '' }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const rocketsRef = useRef<Rocket[]>([]);
    const raysRef = useRef<Ray[]>([]);
    const bloomsRef = useRef<Bloom[]>([]);
    const smokesRef = useRef<SmokeCloud[]>([]);
    const firefliesRef = useRef<Firefly[]>([]);
    const sizeRef = useRef({ w: 0, h: 0 });
    const activeRef = useRef(active);
    const timeRef = useRef(0);

    useEffect(() => {
      activeRef.current = active;
    }, [active]);

    const spawnChrysanthemum = (cx: number, cy: number, grand: boolean) => {
      const { w, h } = sizeRef.current;
      const scaleBase = Math.min(1.15, Math.max(0.62, Math.min(w, h) / 760));
      const scale = grand ? scaleBase * 1.05 : scaleBase * 0.72;

      // Cap total active rays gently so mobile stays silky 60fps
      if (raysRef.current.length > 980) {
        raysRef.current.splice(0, 260);
      }

      // Bright detonation radial bloom flash
      bloomsRef.current.push({
        x: cx,
        y: cy,
        radius: 18 * scale,
        maxRadius: (grand ? 280 : 185) * scale,
        alpha: grand ? 0.52 : 0.36,
        decay: 0.022,
      });

      // Soft warm golden lingering smoke haze
      const smokeCount = grand ? 3 : 2;
      for (let s = 0; s < smokeCount; s++) {
        smokesRef.current.push({
          x: cx + (Math.random() - 0.5) * 44 * scale,
          y: cy + (Math.random() - 0.5) * 32 * scale,
          vx: (Math.random() - 0.5) * 0.18,
          vy: -0.14 - Math.random() * 0.12,
          radius: (grand ? 95 : 64) * scale + Math.random() * 35 * scale,
          alpha: grand ? 0.075 : 0.052,
          decay: 0.00075 + Math.random() * 0.00035,
        });
      }

      // Outer dense symmetrical chrysanthemum sphere (140 to 210 rays for grand bursts)
      const outerRings = grand ? 3 : 2;
      const raysPerRing = grand ? [88, 66, 46] : [64, 42];
      const speedMults = grand ? [1.0, 0.78, 0.52] : [0.95, 0.62];

      for (let r = 0; r < outerRings; r++) {
        const count = raysPerRing[r];
        const baseSpeed = (grand ? 5.9 : 4.5) * scale * speedMults[r];
        const ringOffset = Math.random() * Math.PI * 2;

        for (let i = 0; i < count; i++) {
          const angle = ringOffset + (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.032;
          const speed = baseSpeed * (0.94 + Math.random() * 0.11);
          const maxHistory = grand ? 16 + (i % 4) : 13 + (i % 3);

          raysRef.current.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            age: 0,
            life: (grand ? 92 : 76) + Math.random() * 24,
            drag: 0.962 + Math.random() * 0.006,
            gravity: 0.038 + r * 0.004,
            width: r === 0 ? 2.25 : r === 1 ? 1.8 : 1.45,
            maxHistory,
            history: [{ x: cx, y: cy }],
            tint: r === outerRings - 1 ? 1 : 0,
          });
        }
      }
    };

    const launchRocket = (targetX?: number, targetY?: number, grand = true) => {
      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) return;

      const x = targetX ?? w * (0.14 + Math.random() * 0.72);
      const minY = h * 0.12;
      const maxY = h * 0.42;
      const ty = targetY ?? minY + Math.random() * (maxY - minY);
      const startY = overlayOnly ? h * 0.92 : h * 0.96;

      // Perfectly straight vertical ascent from behind the mountains
      rocketsRef.current.push({
        x,
        y: startY,
        vy: -(8.6 + Math.random() * 2.4),
        targetY: Math.max(48, Math.min(h * 0.65, ty)),
        grand,
        trail: [{ x, y: startY }],
      });
    };

    useImperativeHandle(ref, () => ({
      launchBurst: (clientX?: number, clientY?: number) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        if (typeof clientX === 'number' && typeof clientY === 'number') {
          const rect = canvas.getBoundingClientRect();
          const x = clientX - rect.left;
          const y = clientY - rect.top;
          if (y > rect.height * 0.65) {
            launchRocket(x, rect.height * 0.28, true);
          } else {
            spawnChrysanthemum(x, y, true);
          }
        } else {
          launchRocket(undefined, undefined, true);
        }
      },
      launchVolley: (count = 3) => {
        const { w, h } = sizeRef.current;
        if (w === 0 || h === 0) return;
        for (let i = 0; i < count; i++) {
          window.setTimeout(() => {
            if (!activeRef.current && !overlayOnly) return;
            const tx = w * (0.18 + ((i + 0.5) / count) * 0.64 + (Math.random() - 0.5) * 0.08);
            const ty = h * (0.18 + Math.random() * 0.22);
            if (overlayOnly) {
              spawnChrysanthemum(tx, ty, i === 0 || i === Math.floor(count / 2));
            } else {
              launchRocket(tx, ty, i === Math.floor(count / 2));
            }
          }, i * 260);
        }
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const resize = () => {
        const parent = canvas.parentElement;
        const width = parent ? parent.clientWidth : window.innerWidth;
        const height = parent ? parent.clientHeight : window.innerHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        sizeRef.current = { w: width, h: height };
      };

      resize();
      window.addEventListener('resize', resize);

      // Gentle glowing firefly/ember specks drifting near the lower horizon
      if (!overlayOnly) {
        firefliesRef.current = Array.from({ length: 24 }, () => ({
          x: Math.random(),
          yOffset: 16 + Math.random() * 145,
          vx: (Math.random() - 0.5) * 0.00018,
          phase: Math.random() * Math.PI * 2,
          size: 1.0 + Math.random() * 1.4,
        }));
      }

      let rafId = 0;
      let autoIntervalId: number | null = null;
      const openerTimers: number[] = [];

      // Immediate sweeping anime hanabi opening on homepage load
      if (autoLaunch && active && !overlayOnly) {
        const { w, h } = sizeRef.current;
        if (w > 0 && h > 0) {
          spawnChrysanthemum(w * 0.5, h * 0.24, true);
          openerTimers.push(
            window.setTimeout(() => {
              if (activeRef.current) spawnChrysanthemum(w * 0.21, h * 0.3, false);
            }, 220),
            window.setTimeout(() => {
              if (activeRef.current) spawnChrysanthemum(w * 0.79, h * 0.27, false);
            }, 390),
            window.setTimeout(() => {
              if (activeRef.current) {
                launchRocket(w * 0.34, h * 0.2, true);
                launchRocket(w * 0.67, h * 0.24, false);
              }
            }, 680)
          );
        }

        // Overlapping grand-finale rhythm
        autoIntervalId = window.setInterval(() => {
          if (!activeRef.current || document.hidden) return;
          const cw = sizeRef.current.w;
          const ch = sizeRef.current.h;
          const roll = Math.random();

          if (roll > 0.6) {
            // Sweeping trio launch
            launchRocket(cw * (0.16 + Math.random() * 0.2), ch * (0.2 + Math.random() * 0.16), false);
            window.setTimeout(() => {
              if (activeRef.current) {
                launchRocket(cw * (0.4 + Math.random() * 0.2), ch * (0.14 + Math.random() * 0.14), true);
              }
            }, 220);
            window.setTimeout(() => {
              if (activeRef.current) {
                launchRocket(cw * (0.68 + Math.random() * 0.18), ch * (0.2 + Math.random() * 0.16), false);
              }
            }, 460);
          } else if (roll > 0.25) {
            launchRocket(cw * (0.18 + Math.random() * 0.64), ch * (0.14 + Math.random() * 0.24), true);
          } else {
            launchRocket(cw * (0.2 + Math.random() * 0.25), ch * (0.18 + Math.random() * 0.18), false);
            launchRocket(cw * (0.58 + Math.random() * 0.24), ch * (0.18 + Math.random() * 0.18), true);
          }
        }, 2150);
      }

      const drawMountains = (w: number, h: number, ambientLight: number) => {
        const steps = 60;

        // Back rolling range
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let i = 0; i <= steps; i++) {
          const x = (i / steps) * w;
          ctx.lineTo(x, ridgeY(x, w, h, 'back'));
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = '#081122';
        ctx.fill();

        // Subtle warm golden ridge light when big hanabi blooms explode
        if (ambientLight > 0.01) {
          ctx.beginPath();
          for (let i = 0; i <= steps; i++) {
            const x = (i / steps) * w;
            const y = ridgeY(x, w, h, 'back');
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(255, 204, 118, ${Math.min(0.42, ambientLight * 0.45)})`;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }

        // Front darker rolling range
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let i = 0; i <= steps; i++) {
          const x = (i / steps) * w;
          ctx.lineTo(x, ridgeY(x, w, h, 'front'));
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = '#040812';
        ctx.fill();

        if (ambientLight > 0.02) {
          ctx.beginPath();
          for (let i = 0; i <= steps; i++) {
            const x = (i / steps) * w;
            const y = ridgeY(x, w, h, 'front');
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(255, 178, 92, ${Math.min(0.28, ambientLight * 0.28)})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      };

      const render = () => {
        timeRef.current += 0.016;
        const { w, h } = sizeRef.current;
        ctx.clearRect(0, 0, w, h);

        // Compute ambient detonation light wash for sky + ridges
        let ambientLight = 0;
        for (const b of bloomsRef.current) {
          ambientLight += b.alpha * 0.65;
        }
        ambientLight = Math.min(1, ambientLight);

        // 1. Deep midnight blue sky backdrop (skipped in transparent dashboard overlay mode)
        if (!overlayOnly) {
          const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
          skyGrad.addColorStop(0, '#040917');
          skyGrad.addColorStop(0.56, '#0a1733');
          skyGrad.addColorStop(0.86, '#182b52');
          skyGrad.addColorStop(1, '#122140');
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, w, h);

          // Soft ambient warm golden wash across sky during grand detonations
          if (ambientLight > 0.01) {
            const wash = ctx.createRadialGradient(
              w * 0.5,
              h * 0.34,
              20,
              w * 0.5,
              h * 0.42,
              Math.max(w, h) * 0.68
            );
            wash.addColorStop(0, `rgba(255, 200, 108, ${ambientLight * 0.14})`);
            wash.addColorStop(0.55, `rgba(255, 152, 62, ${ambientLight * 0.06})`);
            wash.addColorStop(1, 'rgba(10, 23, 51, 0)');
            ctx.fillStyle = wash;
            ctx.fillRect(0, 0, w, h);
          }

          // Subtle tiny stars high in the midnight sky
          ctx.fillStyle = 'rgba(226, 236, 255, 0.35)';
          for (let i = 0; i < 28; i++) {
            const sx = ((i * 197.3) % 100) / 100 * w;
            const sy = ((i * 83.7) % 52) / 100 * h;
            const sr = i % 5 === 0 ? 1.25 : 0.75;
            ctx.fillRect(sx, sy, sr, sr);
          }
        }

        // 2. Lingering warm golden smoke haze clouds behind bursts
        for (let i = smokesRef.current.length - 1; i >= 0; i--) {
          const s = smokesRef.current[i];
          s.x += s.vx;
          s.y += s.vy;
          s.radius += 0.22;
          s.alpha -= s.decay;
          if (s.alpha <= 0.002) {
            smokesRef.current.splice(i, 1);
            continue;
          }
          const grad = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, s.radius);
          const litAlpha = s.alpha * (1 + ambientLight * 0.9);
          grad.addColorStop(0, `rgba(255, 206, 130, ${litAlpha})`);
          grad.addColorStop(0.5, `rgba(255, 168, 92, ${litAlpha * 0.45})`);
          grad.addColorStop(1, 'rgba(255, 148, 70, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // 3. Bright crisp additive blending for launches, blooms, and continuous chrysanthemum rays
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Detonation radial bloom flashes
        for (let i = bloomsRef.current.length - 1; i >= 0; i--) {
          const b = bloomsRef.current[i];
          b.radius += (b.maxRadius - b.radius) * 0.14;
          b.alpha -= b.decay;
          if (b.alpha <= 0.008) {
            bloomsRef.current.splice(i, 1);
            continue;
          }
          const bg = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, b.radius);
          bg.addColorStop(0, `rgba(255, 255, 255, ${b.alpha * 0.95})`);
          bg.addColorStop(0.28, `rgba(255, 227, 130, ${b.alpha * 0.58})`);
          bg.addColorStop(0.62, `rgba(255, 148, 48, ${b.alpha * 0.2})`);
          bg.addColorStop(1, 'rgba(255, 136, 38, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Perfectly straight vertical white/ice-blue launch streaks
        for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
          const r = rocketsRef.current[i];
          r.y += r.vy;
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 14) r.trail.shift();

          if (r.trail.length > 1) {
            const tailStart = r.trail[0];
            const head = r.trail[r.trail.length - 1];
            const lg = ctx.createLinearGradient(tailStart.x, tailStart.y, head.x, head.y);
            lg.addColorStop(0, 'rgba(180, 220, 255, 0)');
            lg.addColorStop(0.65, 'rgba(220, 240, 255, 0.52)');
            lg.addColorStop(1, 'rgba(255, 255, 255, 0.96)');

            ctx.strokeStyle = lg;
            ctx.lineWidth = r.grand ? 2.4 : 1.7;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(tailStart.x, tailStart.y);
            ctx.lineTo(head.x, head.y);
            ctx.stroke();

            // Crisp bright tip
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(head.x, head.y, r.grand ? 2.3 : 1.7, 0, Math.PI * 2);
            ctx.fill();
          }

          if (r.y <= r.targetY) {
            spawnChrysanthemum(r.x, r.y, r.grand);
            rocketsRef.current.splice(i, 1);
          }
        }

        // Continuous tapered chrysanthemum light rays with smooth gravity droop
        ctx.lineCap = 'round';
        for (let i = raysRef.current.length - 1; i >= 0; i--) {
          const ray = raysRef.current[i];
          ray.age += 1;
          ray.vx *= ray.drag;
          ray.vy = ray.vy * ray.drag + ray.gravity;
          ray.x += ray.vx;
          ray.y += ray.vy;
          ray.history.push({ x: ray.x, y: ray.y });
          if (ray.history.length > ray.maxHistory) ray.history.shift();

          const t = ray.age / ray.life;
          if (t >= 1) {
            raysRef.current.splice(i, 1);
            continue;
          }

          const fade = Math.pow(1 - t, 1.35);
          const hist = ray.history;
          const len = hist.length;
          if (len < 2) continue;

          // Smooth color progression from blinding white -> bright gold -> warm yellow -> rich amber-orange
          const tail = hist[0];
          const head = hist[len - 1];
          const tg = ctx.createLinearGradient(tail.x, tail.y, head.x, head.y);

          if (t < 0.28) {
            tg.addColorStop(0, `rgba(255, 136, 38, 0)`);
            tg.addColorStop(0.45, `rgba(255, 227, 130, ${fade * 0.65})`);
            tg.addColorStop(1, `rgba(255, 255, 255, ${fade})`);
          } else if (t < 0.65 && ray.tint === 0) {
            tg.addColorStop(0, `rgba(255, 136, 38, 0)`);
            tg.addColorStop(0.4, `rgba(255, 184, 77, ${fade * 0.58})`);
            tg.addColorStop(0.82, `rgba(255, 227, 130, ${fade * 0.9})`);
            tg.addColorStop(1, `rgba(255, 252, 238, ${fade})`);
          } else {
            tg.addColorStop(0, `rgba(255, 110, 26, 0)`);
            tg.addColorStop(0.5, `rgba(255, 136, 38, ${fade * 0.52})`);
            tg.addColorStop(0.9, `rgba(255, 184, 77, ${fade * 0.88})`);
            tg.addColorStop(1, `rgba(255, 227, 130, ${fade})`);
          }

          ctx.strokeStyle = tg;
          ctx.lineWidth = ray.width * (0.45 + 0.55 * (1 - t));
          ctx.beginPath();
          ctx.moveTo(hist[0].x, hist[0].y);
          for (let k = 1; k < len; k++) {
            ctx.lineTo(hist[k].x, hist[k].y);
          }
          ctx.stroke();

          // Luminous pinpoint head on each ray
          ctx.fillStyle =
            t < 0.35
              ? `rgba(255, 255, 255, ${fade})`
              : `rgba(255, 227, 130, ${fade * 0.95})`;
          ctx.beginPath();
          ctx.arc(head.x, head.y, Math.max(0.9, ray.width * 0.58), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        // 4. Rolling dark Japanese mountains along the bottom horizon + drifting embers
        if (!overlayOnly) {
          drawMountains(w, h, ambientLight);

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (const f of firefliesRef.current) {
            f.x += f.vx;
            if (f.x < -0.02) f.x = 1.02;
            if (f.x > 1.02) f.x = -0.02;
            const fx = f.x * w;
            const fy =
              h -
              f.yOffset +
              Math.sin(timeRef.current * 0.9 + f.phase) * 9;
            const alpha = 0.22 + (Math.sin(timeRef.current * 1.4 + f.phase) * 0.5 + 0.5) * 0.45;
            ctx.fillStyle = `rgba(255, 212, 128, ${alpha})`;
            ctx.beginPath();
            ctx.arc(fx, fy, f.size, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }

        if (!activeRef.current && !overlayOnly) {
          rocketsRef.current = [];
        }

        rafId = window.requestAnimationFrame(render);
      };

      rafId = window.requestAnimationFrame(render);

      return () => {
        window.cancelAnimationFrame(rafId);
        openerTimers.forEach((id) => window.clearTimeout(id));
        if (autoIntervalId !== null) window.clearInterval(autoIntervalId);
        window.removeEventListener('resize', resize);
      };
    }, [active, autoLaunch, overlayOnly]);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none select-none ${className}`}
      />
    );
  }
);

FireworksCanvas.displayName = 'FireworksCanvas';
