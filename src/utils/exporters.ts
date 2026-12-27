import { jsPDF } from 'jspdf';
import type { WabiBoardState, VisionCard } from '../types/wabi';
import { OUTER_BLOCK_INDICES, VISION_THEMES, WABI_QUOTES } from '../data/presets';
import { formatBoardTitle } from './storage';

const ACTION_CELL_POSITIONS = [0, 1, 2, 3, 5, 6, 7, 8] as const;

async function ensureFontsReady() {
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 1200)),
      ]);
    }
  } catch {
    // Proceed with fallback fonts if font loading fails offline
  }
}

function triggerDownload(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function canvasToBlobDownload(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not generate PNG image.'));
          return;
        }
        const url = URL.createObjectURL(blob);
        triggerDownload(url, filename);
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        resolve();
      },
      'image/png',
      1.0
    );
  });
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const clean = text.trim();
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      // Handle very long single words
      if (ctx.measureText(word).width > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);

  if (lines.length === maxLines) {
    const joinedLength = lines.join(' ').length;
    if (joinedLength < clean.length) {
      let last = lines[maxLines - 1];
      while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1);
      }
      lines[maxLines - 1] = `${last.trimEnd()}…`;
    }
  }
  return lines;
}

function drawHankoSeal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  year = '2027'
) {
  ctx.save();
  roundRectPath(ctx, x, y, size, size, size * 0.14);
  ctx.fillStyle = 'rgba(200, 75, 49, 0.08)';
  ctx.fill();
  ctx.lineWidth = Math.max(3, size * 0.055);
  ctx.strokeStyle = '#C84B31';
  ctx.stroke();

  ctx.fillStyle = '#C84B31';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(size * 0.25)}px "Noto Serif JP", Georgia, serif`;
  ctx.fillText(year, x + size / 2, y + size * 0.37);
  ctx.font = `700 ${Math.round(size * 0.27)}px "Noto Serif JP", Georgia, serif`;
  ctx.fillText('和美', x + size / 2, y + size * 0.69);
  ctx.restore();
}

function drawKintsugiRule(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
  const grad = ctx.createLinearGradient(x, y, x + width, y);
  grad.addColorStop(0, 'rgba(212, 163, 89, 0)');
  grad.addColorStop(0.2, 'rgba(212, 163, 89, 0.45)');
  grad.addColorStop(0.5, '#D4A359');
  grad.addColorStop(0.8, 'rgba(212, 163, 89, 0.45)');
  grad.addColorStop(1, 'rgba(212, 163, 89, 0)');
  ctx.save();
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, width, 3);
  ctx.restore();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  radius = 10
) {
  ctx.save();
  roundRectPath(ctx, dx, dy, dw, dh, radius);
  ctx.clip();

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = dw / Math.max(1, dh);
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = (img.naturalHeight - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  ctx.restore();
}

function slugifyFilePart(name: string): string {
  const cleaned = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return cleaned || 'my-2027';
}

/* ------------------------------------------------------------------
   1A. High-Resolution PNG Poster — 9×9 Harada Open Window 64 Mandala
------------------------------------------------------------------- */
export async function downloadMandalaPosterPNG(state: WabiBoardState): Promise<void> {
  await ensureFontsReady();

  const W = 2200;
  const H = 2580;
  const pad = 100;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Warm washi paper background
  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(0, 0, W, H);

  // Delicate outer gold frame
  ctx.strokeStyle = 'rgba(212, 163, 89, 0.45)';
  ctx.lineWidth = 3;
  roundRectPath(ctx, 44, 44, W - 88, H - 88, 28);
  ctx.stroke();

  // Header
  const boardTitle = formatBoardTitle(state.userName);
  ctx.fillStyle = '#A87B32';
  ctx.font = '600 26px "Noto Serif JP", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('WABI 64 · HARADA OPEN WINDOW 64', pad, 132);

  ctx.fillStyle = '#1C1917';
  ctx.font = '600 78px "Fraunces", Georgia, serif';
  ctx.fillText(boardTitle, pad, 224);

  const completed = state.pillars.reduce(
    (sum, p) => sum + p.actions.filter((a) => a.done).length,
    0
  );
  const pct = Math.round((completed / 64) * 100);
  const zoneNote =
    pct >= 70 && pct <= 80
      ? ' · Kintsugi Complete'
      : pct > 80
        ? ' · Beyond Golden Zone'
        : '';

  ctx.fillStyle = '#57534E';
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${completed} / 64 actions (${pct}%)${zoneNote} · Aim for 70–80%`,
    pad,
    278
  );

  // Vermilion 2027 Hanko Seal
  drawHankoSeal(ctx, W - pad - 130, 120, 130, '2027');

  drawKintsugiRule(ctx, pad, 318, W - pad * 2);

  // Full 9×9 Grid inside board frame
  const gridTop = 362;
  const gridSize = W - pad * 2; // 2000px square!
  const outerPad = 18;
  const blockGap = 18;
  const blockSize = (gridSize - outerPad * 2 - blockGap * 2) / 3;
  const cellGap = 6;
  const cellPad = 10;
  const cellSize = (blockSize - cellPad * 2 - cellGap * 2) / 3;

  roundRectPath(ctx, pad, gridTop, gridSize, gridSize, 22);
  ctx.fillStyle = '#F2EADE';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 163, 89, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  for (let blockIdx = 0; blockIdx < 9; blockIdx++) {
    const bRow = Math.floor(blockIdx / 3);
    const bCol = blockIdx % 3;
    const bx = pad + outerPad + bCol * (blockSize + blockGap);
    const by = gridTop + outerPad + bRow * (blockSize + blockGap);
    const isCenterBlock = blockIdx === 4;

    const blockPillarIdx = OUTER_BLOCK_INDICES.indexOf(
      blockIdx as (typeof OUTER_BLOCK_INDICES)[number]
    );
    const blockPillar = !isCenterBlock ? state.pillars[blockPillarIdx] : null;

    roundRectPath(ctx, bx, by, blockSize, blockSize, 14);
    ctx.fillStyle = isCenterBlock ? '#FAF6EE' : '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = isCenterBlock
      ? 'rgba(200, 75, 49, 0.45)'
      : `${blockPillar?.color ?? '#D4A359'}66`;
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let cellIdx = 0; cellIdx < 9; cellIdx++) {
      const cRow = Math.floor(cellIdx / 3);
      const cCol = cellIdx % 3;
      const cx = bx + cellPad + cCol * (cellSize + cellGap);
      const cy = by + cellPad + cRow * (cellSize + cellGap);

      let bg = '#FFFFFF';
      let border = 'rgba(28, 25, 23, 0.12)';
      let textColor = '#1C1917';
      let text = '';
      let isBold = false;
      let isDone = false;
      let emoji = '';

      if (isCenterBlock) {
        if (cellIdx === 4) {
          bg = '#C84B31';
          border = '#A63A23';
          textColor = '#FAF6EE';
          text = state.mainGoal || 'My 2027 Main Goal';
          isBold = true;
        } else {
          const pIdx = OUTER_BLOCK_INDICES.indexOf(
            cellIdx as (typeof OUTER_BLOCK_INDICES)[number]
          );
          const p = state.pillars[pIdx];
          bg = p.tint;
          border = `${p.color}70`;
          text = p.title || `Pillar ${pIdx + 1}`;
          emoji = p.emoji;
          isBold = true;
        }
      } else if (blockPillar) {
        if (cellIdx === 4) {
          bg = blockPillar.tint;
          border = `${blockPillar.color}99`;
          text = blockPillar.title || `Pillar ${blockPillar.id + 1}`;
          emoji = blockPillar.emoji;
          isBold = true;
        } else {
          const aIdx = ACTION_CELL_POSITIONS.indexOf(
            cellIdx as (typeof ACTION_CELL_POSITIONS)[number]
          );
          const action = blockPillar.actions[aIdx];
          bg = action.done ? '#FAF1DF' : '#FFFFFF';
          border = action.done ? '#D4A359' : 'rgba(28, 25, 23, 0.1)';
          textColor = action.done ? '#57534E' : '#1C1917';
          text = action.text;
          isDone = action.done;
        }
      }

      roundRectPath(ctx, cx, cy, cellSize, cellSize, 10);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = border;
      ctx.lineWidth = isDone ? 2.5 : 1.5;
      ctx.stroke();

      // Done check badge
      if (isDone) {
        ctx.beginPath();
        ctx.arc(cx + cellSize - 19, cy + 19, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#D4A359';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx + cellSize - 24, cy + 19);
        ctx.lineTo(cx + cellSize - 20, cy + 23);
        ctx.lineTo(cx + cellSize - 13.5, cy + 15.5);
        ctx.stroke();
      }

      // Draw emoji at top of pillar/hub cells
      let textOffsetY = 0;
      if (emoji) {
        ctx.font = '32px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emoji, cx + cellSize / 2, cy + 36);
        textOffsetY = 18;
      }

      // Draw wrapped cell text
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = isBold
        ? cellIdx === 4 && isCenterBlock
          ? '600 22px "Fraunces", Georgia, serif'
          : '600 20px "Plus Jakarta Sans", sans-serif'
        : '500 18px "Plus Jakarta Sans", sans-serif';

      const maxLines = emoji ? 4 : 5;
      const lines = wrapCanvasText(ctx, text, cellSize - 22, maxLines);
      const lineH = isBold ? 25 : 22;
      const startY =
        cy + cellSize / 2 + textOffsetY - ((lines.length - 1) * lineH) / 2;

      lines.forEach((line, i) => {
        ctx.fillText(line, cx + cellSize / 2, startY + i * lineH);
      });
    }
  }

  // Footer
  const footerY = gridTop + gridSize + 72;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#57534E';
  ctx.font = 'italic 26px "Fraunces", Georgia, serif';
  ctx.fillText('“Progress stitched in gold outshines perfection left unfinished.”', pad, footerY);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#1C1917';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Gift from Akash Chandrasekar', W - pad, footerY);

  await canvasToBlobDownload(canvas, `wabi64-mandala-${slugifyFilePart(state.userName)}.png`);
}

/* ------------------------------------------------------------------
   1B. High-Resolution PNG Poster — 2027 Photo Vision Board
------------------------------------------------------------------- */
export async function downloadVisionPosterPNG(state: WabiBoardState): Promise<void> {
  await ensureFontsReady();

  const t = VISION_THEMES[state.visionTheme];
  const W = 2200;
  const pad = 100;
  const cols = 3;
  const gap = 44;
  const cardW = (W - pad * 2 - gap * (cols - 1)) / cols;
  const cardH = 620;
  const cards: VisionCard[] = state.visionCards;
  const rows = Math.max(1, Math.ceil(cards.length / cols));
  const gridTop = 360;
  const H = Math.max(1500, gridTop + rows * cardH + (rows - 1) * gap + 220);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Preload all card images in parallel
  const images = await Promise.all(
    cards.map((c) => (c.imageUrl ? loadImage(c.imageUrl) : Promise.resolve(null)))
  );

  // Background
  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = t.isDark ? 'rgba(212, 163, 89, 0.35)' : 'rgba(212, 163, 89, 0.48)';
  ctx.lineWidth = 3;
  roundRectPath(ctx, 44, 44, W - 88, H - 88, 28);
  ctx.stroke();

  // Header
  ctx.fillStyle = t.accent;
  ctx.font = '600 26px "Noto Serif JP", Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`WABI 64 · 2027 VISION BOARD · ${t.name.toUpperCase()}`, pad, 132);

  ctx.fillStyle = t.ink;
  ctx.font = '600 78px "Fraunces", Georgia, serif';
  ctx.fillText(formatBoardTitle(state.userName), pad, 224);

  const completed = cards.filter((c) => c.completed).length;
  const pct = cards.length > 0 ? Math.round((completed / cards.length) * 100) : 0;
  ctx.fillStyle = t.muted;
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    cards.length > 0
      ? `${completed} / ${cards.length} vision goals completed (${pct}%)`
      : 'An open 2027 canvas waiting for dreams',
    pad,
    278
  );

  drawHankoSeal(ctx, W - pad - 130, 120, 130, '2027');
  drawKintsugiRule(ctx, pad, 318, W - pad * 2);

  if (cards.length === 0) {
    ctx.textAlign = 'center';
    ctx.fillStyle = t.muted;
    ctx.font = 'italic 44px "Fraunces", Georgia, serif';
    ctx.fillText('“Add photos and intentions to shape your 2027.”', W / 2, H / 2);
  } else {
    cards.forEach((card, idx) => {
      const r = Math.floor(idx / cols);
      const c = idx % cols;
      const x = pad + c * (cardW + gap);
      const y = gridTop + r * (cardH + gap);

      ctx.save();
      roundRectPath(ctx, x, y, cardW, cardH, 20);
      ctx.fillStyle = state.visionLayout === 'polaroid' && !t.isDark ? '#FFFEFA' : t.cardBg;
      ctx.fill();
      ctx.strokeStyle = card.completed ? '#D4A359' : t.isDark ? 'rgba(212,163,89,0.28)' : 'rgba(28,25,23,0.12)';
      ctx.lineWidth = card.completed ? 4 : 2;
      ctx.stroke();

      const innerPad = 24;
      const imgH = 380;
      const img = images[idx];

      if (img) {
        drawCoverImage(ctx, img, x + innerPad, y + innerPad, cardW - innerPad * 2, imgH, 12);
      } else {
        roundRectPath(ctx, x + innerPad, y + innerPad, cardW - innerPad * 2, imgH, 12);
        ctx.fillStyle = t.isDark ? '#2A2533' : card.paperTone || '#FBF1E3';
        ctx.fill();
        ctx.fillStyle = t.isDark ? '#F6F1E7' : '#1C1917';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'italic 32px "Fraunces", Georgia, serif';
        const qLines = wrapCanvasText(ctx, `“${card.caption || card.goal || '2027'}”`, cardW - innerPad * 4, 5);
        const startY = y + innerPad + imgH / 2 - ((qLines.length - 1) * 42) / 2;
        qLines.forEach((line, li) => {
          ctx.fillText(line, x + cardW / 2, startY + li * 42);
        });
      }

      // Meta row
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = t.muted;
      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      const metaLabel = `${card.category || 'Vision'}${card.completed ? ' · Completed' : ''}`;
      ctx.fillText(metaLabel, x + innerPad, y + innerPad + imgH + 22);

      // Goal
      let textY = y + innerPad + imgH + 56;
      if (card.goal) {
        ctx.fillStyle = t.ink;
        ctx.font = '600 28px "Fraunces", Georgia, serif';
        const gLines = wrapCanvasText(ctx, card.goal, cardW - innerPad * 2, 2);
        gLines.forEach((line) => {
          ctx.fillText(line, x + innerPad, textY);
          textY += 36;
        });
      }

      // Caption if photo card
      if (img && card.caption) {
        ctx.fillStyle = t.muted;
        ctx.font = 'italic 22px "Fraunces", Georgia, serif';
        const cLines = wrapCanvasText(ctx, card.caption, cardW - innerPad * 2, 2);
        cLines.forEach((line) => {
          ctx.fillText(line, x + innerPad, textY + 4);
          textY += 28;
        });
      }

      // Completed gold dot
      if (card.completed) {
        ctx.beginPath();
        ctx.arc(x + cardW - innerPad - 18, y + innerPad + imgH + 30, 14, 0, Math.PI * 2);
        ctx.fillStyle = '#D4A359';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + cardW - innerPad - 25, y + innerPad + imgH + 30);
        ctx.lineTo(x + cardW - innerPad - 19, y + innerPad + imgH + 36);
        ctx.lineTo(x + cardW - innerPad - 11, y + innerPad + imgH + 24);
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  // Footer
  const footerY = H - 108;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.fillStyle = t.muted;
  ctx.font = 'italic 26px "Fraunces", Georgia, serif';
  ctx.fillText('Wabi-Sabi: Aim for 70–80%, progress over perfection.', pad, footerY);

  ctx.textAlign = 'right';
  ctx.fillStyle = t.ink;
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Gift from Akash Chandrasekar', W - pad, footerY);

  await canvasToBlobDownload(canvas, `wabi64-vision-${slugifyFilePart(state.userName)}.png`);
}

/* ------------------------------------------------------------------
   2. Phone Wallpaper PNG (1080 × 1920, 9:16)
------------------------------------------------------------------- */
export async function downloadWallpaperPNG(state: WabiBoardState, quoteIndex = 0): Promise<void> {
  await ensureFontsReady();

  const W = 1080;
  const H = 1920;
  const pad = 76;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Warm washi vertical backdrop with subtle dawn radial glow
  ctx.fillStyle = '#FAF6EE';
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 340, 40, W / 2, 340, 620);
  glow.addColorStop(0, 'rgba(212, 163, 89, 0.2)');
  glow.addColorStop(0.6, 'rgba(200, 75, 49, 0.06)');
  glow.addColorStop(1, 'rgba(250, 246, 238, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 980);

  // Inner golden hairline border
  ctx.strokeStyle = 'rgba(212, 163, 89, 0.42)';
  ctx.lineWidth = 2;
  roundRectPath(ctx, 36, 36, W - 72, H - 72, 34);
  ctx.stroke();

  // Top Japanese mark + Hanko seal
  ctx.fillStyle = '#A87B32';
  ctx.textAlign = 'center';
  ctx.font = '600 22px "Noto Serif JP", Georgia, serif';
  ctx.fillText('二〇二七 · WABI 64', W / 2, 148);

  drawHankoSeal(ctx, W / 2 - 48, 182, 96, '2027');

  // Board Owner Name
  ctx.fillStyle = '#57534E';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(formatBoardTitle(state.userName), W / 2, 346);

  // Main Goal centerpiece
  ctx.fillStyle = '#1C1917';
  ctx.font = '600 54px "Fraunces", Georgia, serif';
  const goalText = state.mainGoal || 'A calm, joyful, purposeful 2027';
  const goalLines = wrapCanvasText(ctx, goalText, W - pad * 2 - 20, 4);
  let gy = 434;
  goalLines.forEach((line) => {
    ctx.fillText(line, W / 2, gy);
    gy += 68;
  });

  drawKintsugiRule(ctx, pad + 60, gy + 20, W - (pad + 60) * 2);

  // 8 Pillars in crisp 2×4 editorial grid
  const gridTop = gy + 74;
  const colGap = 28;
  const rowGap = 24;
  const cardW = (W - pad * 2 - colGap) / 2;
  const cardH = 178;

  state.pillars.forEach((pillar, idx) => {
    const row = Math.floor(idx / 2);
    const col = idx % 2;
    const x = pad + col * (cardW + colGap);
    const y = gridTop + row * (cardH + rowGap);
    const done = pillar.actions.filter((a) => a.done).length;

    roundRectPath(ctx, x, y, cardW, cardH, 22);
    ctx.fillStyle = '#FFFDF9';
    ctx.fill();
    ctx.strokeStyle = `${pillar.color}55`;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Soft color dot + emoji
    ctx.textAlign = 'left';
    ctx.font = '34px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';
    ctx.fillText(pillar.emoji, x + 26, y + 54);

    ctx.textAlign = 'right';
    ctx.fillStyle = pillar.color;
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(`${done}/8`, x + cardW - 26, y + 50);

    // Pillar title
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1C1917';
    ctx.font = '600 29px "Fraunces", Georgia, serif';
    const pLines = wrapCanvasText(ctx, pillar.title || `Pillar ${idx + 1}`, cardW - 52, 2);
    pLines.forEach((line, li) => {
      ctx.fillText(line, x + 26, y + 106 + li * 36);
    });
  });

  // Wabi-Sabi quote near bottom
  const quote = WABI_QUOTES[quoteIndex % WABI_QUOTES.length];
  ctx.textAlign = 'center';
  ctx.fillStyle = '#57534E';
  ctx.font = 'italic 30px "Fraunces", Georgia, serif';
  const qLines = wrapCanvasText(ctx, `“${quote}”`, W - pad * 2 - 40, 3);
  let qy = H - 270;
  qLines.forEach((line) => {
    ctx.fillText(line, W / 2, qy);
    qy += 42;
  });

  drawKintsugiRule(ctx, W / 2 - 140, H - 152, 280);

  ctx.fillStyle = '#1C1917';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Gift from Akash Chandrasekar', W / 2, H - 104);

  await canvasToBlobDownload(canvas, `wabi64-wallpaper-2027-${slugifyFilePart(state.userName)}.png`);
}

/* ------------------------------------------------------------------
   3. Printable Landscape A4 PDF using jsPDF (includes Dares!)
------------------------------------------------------------------- */
export function downloadPrintablePDF(state: WabiBoardState): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const pageW = 297;
  const pageH = 210;
  const margin = 10;

  // --- PAGE 1: FULL 9×9 MANDALA ---
  doc.setFillColor(250, 246, 238);
  doc.rect(0, 0, pageW, pageH, 'F');

  // Header
  doc.setTextColor(168, 123, 50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('WABI 64 · HARADA OPEN WINDOW 64', margin, 11);

  doc.setTextColor(28, 25, 23);
  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.text(formatBoardTitle(state.userName), margin, 18);

  const completed = state.pillars.reduce(
    (sum, p) => sum + p.actions.filter((a) => a.done).length,
    0
  );
  const pct = Math.round((completed / 64) * 100);
  doc.setTextColor(87, 83, 78);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text(
    `${completed} / 64 actions (${pct}%) · Golden Wabi-Sabi Zone: 70–80% (45–51 boxes)`,
    margin,
    23
  );

  // Small vermilion seal box top right
  doc.setDrawColor(200, 75, 49);
  doc.setLineWidth(0.6);
  doc.roundedRect(pageW - margin - 14, 7, 14, 14, 1.5, 1.5, 'S');
  doc.setTextColor(200, 75, 49);
  doc.setFont('times', 'bold');
  doc.setFontSize(8);
  doc.text('2027', pageW - margin - 7, 13.5, { align: 'center' });
  doc.setFontSize(6.5);
  doc.text('WABI', pageW - margin - 7, 18, { align: 'center' });

  // Grid dimensions filling landscape A4 harmoniously
  const gridTop = 27;
  const gridW = pageW - margin * 2;
  const gridH = pageH - gridTop - 13;
  const blockGap = 2.4;
  const blockW = (gridW - blockGap * 2) / 3;
  const blockH = (gridH - blockGap * 2) / 3;
  const cellW = blockW / 3;
  const cellH = blockH / 3;

  for (let bIdx = 0; bIdx < 9; bIdx++) {
    const bRow = Math.floor(bIdx / 3);
    const bCol = bIdx % 3;
    const bx = margin + bCol * (blockW + blockGap);
    const by = gridTop + bRow * (blockH + blockGap);
    const isCenterBlock = bIdx === 4;
    const pIdx = OUTER_BLOCK_INDICES.indexOf(bIdx as (typeof OUTER_BLOCK_INDICES)[number]);
    const blockPillar = !isCenterBlock ? state.pillars[pIdx] : null;

    // Outer block frame
    doc.setDrawColor(isCenterBlock ? 200 : 180, isCenterBlock ? 75 : 145, isCenterBlock ? 49 : 90);
    doc.setLineWidth(0.45);
    doc.rect(bx, by, blockW, blockH, 'S');

    for (let cIdx = 0; cIdx < 9; cIdx++) {
      const cRow = Math.floor(cIdx / 3);
      const cCol = cIdx % 3;
      const cx = bx + cCol * cellW;
      const cy = by + cRow * cellH;

      let text = '';
      let bold = false;
      let isDone = false;
      let showBox = false;

      if (isCenterBlock) {
        if (cIdx === 4) {
          doc.setFillColor(200, 75, 49);
          doc.rect(cx, cy, cellW, cellH, 'F');
          doc.setTextColor(250, 246, 238);
          text = state.mainGoal || '2027 Main Goal';
          bold = true;
        } else {
          const cpIdx = OUTER_BLOCK_INDICES.indexOf(cIdx as (typeof OUTER_BLOCK_INDICES)[number]);
          doc.setFillColor(242, 234, 222);
          doc.rect(cx, cy, cellW, cellH, 'F');
          doc.setTextColor(28, 25, 23);
          text = state.pillars[cpIdx].title || `Pillar ${cpIdx + 1}`;
          bold = true;
        }
      } else if (blockPillar) {
        if (cIdx === 4) {
          doc.setFillColor(242, 234, 222);
          doc.rect(cx, cy, cellW, cellH, 'F');
          doc.setTextColor(28, 25, 23);
          text = blockPillar.title || `Pillar ${blockPillar.id + 1}`;
          bold = true;
        } else {
          const aIdx = ACTION_CELL_POSITIONS.indexOf(cIdx as (typeof ACTION_CELL_POSITIONS)[number]);
          const action = blockPillar.actions[aIdx];
          isDone = action.done;
          showBox = true;
          doc.setFillColor(isDone ? 250 : 255, isDone ? 241 : 253, isDone ? 223 : 249);
          doc.rect(cx, cy, cellW, cellH, 'F');
          doc.setTextColor(28, 25, 23);
          text = action.text;
        }
      }

      doc.setDrawColor(210, 200, 185);
      doc.setLineWidth(0.2);
      doc.rect(cx, cy, cellW, cellH, 'S');

      if (showBox) {
        doc.setDrawColor(isDone ? 184 : 160, isDone ? 131 : 150, isDone ? 46 : 138);
        doc.rect(cx + cellW - 3.6, cy + 1.1, 2.5, 2.5, isDone ? 'FD' : 'S');
      }

      if (text) {
        doc.setFont('helvetica', bold ? 'bold' : 'normal');
        doc.setFontSize(bold ? 6.6 : 5.7);
        const maxW = showBox ? cellW - 4.2 : cellW - 2.4;
        const lines = doc.splitTextToSize(text, maxW).slice(0, 4);
        const lineStep = bold ? 2.8 : 2.35;
        const startY = cy + cellH / 2 - ((lines.length - 1) * lineStep) / 2 + 0.8;
        doc.text(lines, cx + cellW / 2 - (showBox ? 0.8 : 0), startY, { align: 'center' });
      }
    }
  }

  // Footer page 1
  doc.setTextColor(87, 83, 78);
  doc.setFont('times', 'italic');
  doc.setFontSize(8);
  doc.text('Wabi-Sabi: Progress over perfection — celebrate reaching 70–80%.', margin, pageH - 5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(28, 25, 23);
  doc.text('Gift from Akash Chandrasekar', pageW - margin, pageH - 5, { align: 'right' });

  // --- PAGE 2: PILLARS, MISS DARES & VISION BOARD SUMMARY ---
  doc.addPage('a4', 'landscape');
  doc.setFillColor(250, 246, 238);
  doc.rect(0, 0, pageW, pageH, 'F');

  doc.setTextColor(168, 123, 50);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('WABI 64 · ACCOUNTABILITY & FUN DARES', margin, 12);

  doc.setTextColor(28, 25, 23);
  doc.setFont('times', 'bold');
  doc.setFontSize(17);
  doc.text(`${formatBoardTitle(state.userName)} — Miss Dares Sheet`, margin, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(87, 83, 78);
  doc.text(`2027 Main Goal: ${state.mainGoal || '(Set your main goal)'}`, margin, 27);

  // 8 Pillars + Dares in 2 columns × 4 rows
  const dTop = 34;
  const dColGap = 8;
  const dRowGap = 5;
  const dW = (pageW - margin * 2 - dColGap) / 2;
  const dH = 26;

  state.pillars.forEach((p, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = margin + col * (dW + dColGap);
    const y = dTop + row * (dH + dRowGap);
    const done = p.actions.filter((a) => a.done).length;

    doc.setFillColor(255, 253, 249);
    doc.setDrawColor(212, 163, 89);
    doc.setLineWidth(0.35);
    doc.roundedRect(x, y, dW, dH, 2, 2, 'FD');

    doc.setTextColor(28, 25, 23);
    doc.setFont('times', 'bold');
    doc.setFontSize(11);
    doc.text(`${idx + 1}. ${p.title || `Pillar ${idx + 1}`}`, x + 4, y + 7);

    doc.setTextColor(87, 83, 78);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(`${done}/8 actions done`, x + dW - 4, y + 7, { align: 'right' });

    doc.setTextColor(200, 75, 49);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.text('If I Miss It — My Dare / Consequence:', x + 4, y + 14);

    doc.setTextColor(28, 25, 23);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    const dareLines = doc.splitTextToSize(p.missDare || '— (add a fun dare)', dW - 8).slice(0, 2);
    doc.text(dareLines, x + 4, y + 19.5);
  });

  // Vision Board Goals & Dares Summary Table
  const vTop = dTop + 4 * (dH + dRowGap) + 5;
  doc.setTextColor(28, 25, 23);
  doc.setFont('times', 'bold');
  doc.setFontSize(12);
  doc.text('2027 Vision Board Goals & Dares', margin, vTop);

  if (state.visionCards.length === 0) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(87, 83, 78);
    doc.text('No vision cards added yet.', margin, vTop + 7);
  } else {
    let ry = vTop + 5.5;
    doc.setFontSize(7.5);
    state.visionCards.slice(0, 6).forEach((c, idx) => {
      doc.setTextColor(28, 25, 23);
      doc.setFont('helvetica', 'bold');
      const label = `${c.completed ? '[x]' : '[ ]'} ${c.goal || c.caption || `Vision ${idx + 1}`}`;
      doc.text(doc.splitTextToSize(label, 145)[0], margin, ry);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(87, 83, 78);
      const dareText = c.missDare ? `Dare: ${c.missDare}` : 'Dare: —';
      doc.text(doc.splitTextToSize(dareText, 120)[0], margin + 150, ry);
      ry += 5.2;
    });
  }

  // Footer page 2
  doc.setTextColor(87, 83, 78);
  doc.setFont('times', 'italic');
  doc.setFontSize(8);
  doc.text('“Fall seven times, mend with gold, rise eight.”', margin, pageH - 5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(28, 25, 23);
  doc.text('Gift from Akash Chandrasekar', pageW - margin, pageH - 5, { align: 'right' });

  doc.save(`wabi64-2027-printable-${slugifyFilePart(state.userName)}.pdf`);
}

/* ------------------------------------------------------------------
   4. JSON Backup Export
------------------------------------------------------------------- */
export function downloadJSONBackup(state: WabiBoardState): void {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `wabi64-backup-${slugifyFilePart(state.userName)}.json`);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
