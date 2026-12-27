import React, { useEffect, useImperativeHandle, useRef } from 'react';

export interface FireworksCanvasHandle {
  launchBurst: (clientX?: number, clientY?: number) => void;
  launchVolley: (count?: number) => void;
}

interface FireworksCanvasProps {
  /** When false, pauses new launches and clears idle frames cleanly */
  active?: boolean;
  /** Whether to auto-launch celebratory shells at gentle intervals */
  autoLaunch?: boolean;
  /** Optional transparent overlay mode (no backdrop tint, suitable for dashboard celebrations) */
  overlayOnly?: boolean;
  className?: string;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  size: number;
  color: string;
  twinkle: boolean;
  trail: Array<{ x: number; y: number }>;
  gravity: number;
}

// Classy, warm Japanese New Year palette — never garish neon
const PALETTE = [
  '#F4D58D', // champagne gold
  '#D4A359', // kintsugi gold
  '#FFF5DE', // warm cream ember
  '#E87A5D', // coral glow
  '#C84B31', // vermilion seal
  '#F5BAC5', // soft sakura
];

function pickColorPair(): [string, string] {
  const primary = PALETTE[Math.floor(Math.random() * PALETTE.length)];
  const secondary =
    Math.random() > 0.35
      ? '#FFF5DE'
      : PALETTE[Math.floor(Math.random() * PALETTE.length)];
  return [primary, secondary];
}

export const FireworksCanvas = React.forwardRef<FireworksCanvasHandle, FireworksCanvasProps>(
  ({ active = true, autoLaunch = true, overlayOnly = false, className = '' }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const rocketsRef = useRef<Rocket[]>([]);
    const sparksRef = useRef<Spark[]>([]);
    const sizeRef = useRef({ w: 0, h: 0 });
    const activeRef = useRef(active);

    useEffect(() => {
      activeRef.current = active;
    }, [active]);

    const createBurstAt = (x: number, y: number, scale = 1) => {
      const [primary, secondary] = pickColorPair();
      const styleRoll = Math.random();
      const sparkCount = Math.round((styleRoll > 0.5 ? 58 : 44) * scale);

      for (let i = 0; i < sparkCount; i++) {
        const angle =
          styleRoll > 0.72
            ? (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.08
            : Math.random() * Math.PI * 2;
        const speed =
          styleRoll > 0.72
            ? (2.6 + Math.random() * 1.1) * scale // crisp chrysanthemum ring
            : (1.2 + Math.random() * 3.8) * scale; // classic layered burst

        const useSecondary = i % 3 === 0;
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          size: useSecondary ? 1.8 + Math.random() * 1.1 : 2.1 + Math.random() * 1.6,
          color: useSecondary ? secondary : primary,
          twinkle: Math.random() > 0.55,
          trail: [{ x, y }],
          gravity: styleRoll > 0.45 ? 0.048 : 0.032,
        });
      }

      // Soft warm core flash sparks
      for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.4 + Math.random() * 1.4) * scale;
        sparksRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.95,
          decay: 0.025 + Math.random() * 0.018,
          size: 2.2 + Math.random() * 1.6,
          color: '#FFF9E8',
          twinkle: true,
          trail: [],
          gravity: 0.015,
        });
      }
    };

    const launchRocket = (targetX?: number, targetY?: number) => {
      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) return;

      const tx = targetX ?? w * (0.14 + Math.random() * 0.72);
      const ty = targetY ?? h * (0.14 + Math.random() * 0.34);
      const startX = tx + (Math.random() - 0.5) * Math.min(110, w * 0.14);
      const startY = h + 10;
      const distY = Math.max(120, startY - ty);
      const flightFrames = 34 + Math.random() * 14;
      const [primary] = pickColorPair();

      rocketsRef.current.push({
        x: startX,
        y: startY,
        vx: (tx - startX) / flightFrames,
        vy: -distY / flightFrames,
        targetY: ty,
        color: primary,
        trail: [{ x: startX, y: startY }],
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
          createBurstAt(x, y, 1.08);
        } else {
          launchRocket();
        }
      },
      launchVolley: (count = 3) => {
        const { w, h } = sizeRef.current;
        for (let i = 0; i < count; i++) {
          window.setTimeout(() => {
            if (!activeRef.current && !overlayOnly) return;
            if (overlayOnly) {
              const x = w * (0.2 + ((i + 0.5) / count) * 0.6 + (Math.random() - 0.5) * 0.08);
              const y = h * (0.22 + Math.random() * 0.24);
              createBurstAt(x, y, 1.05);
            } else {
              launchRocket(
                w * (0.15 + ((i + 0.5) / count) * 0.7 + (Math.random() - 0.5) * 0.1),
                h * (0.15 + Math.random() * 0.26)
              );
            }
          }, i * 240);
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

      let rafId = 0;
      let timerId: number | null = null;
      let burstTimeoutId: number | null = null;

      // Gentle initial opening bursts on homepage load
      if (autoLaunch && active) {
        burstTimeoutId = window.setTimeout(() => {
          const { w, h } = sizeRef.current;
          if (!activeRef.current || w === 0) return;
          createBurstAt(w * 0.24, h * 0.24, 0.95);
          window.setTimeout(() => {
            if (activeRef.current) createBurstAt(w * 0.76, h * 0.2, 1.05);
          }, 320);
          window.setTimeout(() => {
            if (activeRef.current) launchRocket(w * 0.5, h * 0.16);
          }, 760);
        }, 280);

        timerId = window.setInterval(() => {
          if (!activeRef.current || document.hidden) return;
          const count = Math.random() > 0.62 ? 2 : 1;
          for (let i = 0; i < count; i++) {
            window.setTimeout(() => {
              if (activeRef.current) launchRocket();
            }, i * 320);
          }
        }, 2200);
      }

      const render = () => {
        const { w, h } = sizeRef.current;
        ctx.clearRect(0, 0, w, h);

        // Update & draw rising rockets
        for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
          const r = rocketsRef.current[i];
          r.x += r.vx;
          r.y += r.vy;
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 8) r.trail.shift();

          if (r.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(r.trail[0].x, r.trail[0].y);
            for (let t = 1; t < r.trail.length; t++) {
              ctx.lineTo(r.trail[t].x, r.trail[t].y);
            }
            ctx.strokeStyle = 'rgba(244, 213, 141, 0.55)';
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = '#FFF7E0';
          ctx.fill();

          if (r.y <= r.targetY) {
            createBurstAt(r.x, r.y, 0.92 + Math.random() * 0.25);
            rocketsRef.current.splice(i, 1);
          }
        }

        // Update & draw glowing burst sparks
        ctx.globalCompositeOperation = 'lighter';
        for (let i = sparksRef.current.length - 1; i >= 0; i--) {
          const s = sparksRef.current[i];
          s.vx *= 0.968;
          s.vy = s.vy * 0.968 + s.gravity;
          s.x += s.vx;
          s.y += s.vy;
          s.alpha -= s.decay;

          if (s.alpha <= 0.015) {
            sparksRef.current.splice(i, 1);
            continue;
          }

          if (s.trail.length > 0) {
            s.trail.push({ x: s.x, y: s.y });
            if (s.trail.length > 5) s.trail.shift();

            if (s.trail.length > 1) {
              ctx.beginPath();
              ctx.moveTo(s.trail[0].x, s.trail[0].y);
              for (let t = 1; t < s.trail.length; t++) {
                ctx.lineTo(s.trail[t].x, s.trail[t].y);
              }
              ctx.strokeStyle = s.color;
              ctx.globalAlpha = s.alpha * 0.42;
              ctx.lineWidth = Math.max(0.8, s.size * 0.72);
              ctx.stroke();
            }
          }

          const twinkleAlpha = s.twinkle
            ? s.alpha * (0.65 + Math.random() * 0.45)
            : s.alpha;

          ctx.globalAlpha = Math.min(1, twinkleAlpha);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
          ctx.fill();

          // Soft warm outer glow
          ctx.globalAlpha = twinkleAlpha * 0.24;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 2.7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';

        // Clear remaining arrays smoothly if paused
        if (!activeRef.current && !overlayOnly) {
          rocketsRef.current = [];
        }

        rafId = window.requestAnimationFrame(render);
      };

      rafId = window.requestAnimationFrame(render);

      return () => {
        window.cancelAnimationFrame(rafId);
        if (timerId !== null) window.clearInterval(timerId);
        if (burstTimeoutId !== null) window.clearTimeout(burstTimeoutId);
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
