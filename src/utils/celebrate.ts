import confetti from 'canvas-confetti';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Subtle warm kintsugi confetti burst honoring reduced motion preferences */
export function triggerKintsugiConfetti(origin?: { x?: number; y?: number }, intensity: 'subtle' | 'celebrate' = 'subtle') {
  if (prefersReducedMotion()) return;
  try {
    const x = origin?.x ?? 0.5;
    const y = origin?.y ?? 0.58;
    confetti({
      particleCount: intensity === 'celebrate' ? 56 : 22,
      spread: intensity === 'celebrate' ? 75 : 50,
      startVelocity: intensity === 'celebrate' ? 28 : 20,
      gravity: 0.9,
      scalar: intensity === 'celebrate' ? 0.95 : 0.78,
      ticks: intensity === 'celebrate' ? 160 : 105,
      origin: { x, y },
      colors: ['#D4A359', '#E8C784', '#C84B31', '#4A7C59', '#FAF6EE'],
      disableForReducedMotion: true,
    });
  } catch {
    // Gracefully skip if confetti canvas is unavailable
  }
}

/** Compress uploaded image file to a crisp, storage-friendly JPEG data URL */
export function compressImageFile(file: File, maxDimension = 900, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas is unavailable for image compression.'));
          return;
        }
        ctx.fillStyle = '#FAF6EE';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
