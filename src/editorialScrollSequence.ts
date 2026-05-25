import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';

/** Center zoom to crop edge letterboxing (black corners). */
const FRAME_ZOOM = 1.14;

export function initEditorialScrollSequence(): (() => void) | undefined {
  const wrap = document.getElementById('editorial-scroll-wrap');
  const canvas = document.getElementById('editorial-scroll-canvas') as HTMLCanvasElement | null;
  if (!wrap || !canvas) return undefined;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const overlay = wrap.querySelector<HTMLElement>('.editorial-overlay');
  const ctx = canvas.getContext('2d', {alpha: false});
  if (!ctx) return undefined;

  const framePath = (index: number) =>
    `/editorial-scroll-frames/frame_${String(index).padStart(4, '0')}.jpg`;

  let frameCount = 48;
  let images: HTMLImageElement[] = [];
  let currentFrame = -1;
  let scrollTrigger: ScrollTrigger | null = null;

  const updateOverlay = (progress: number) => {
    if (!overlay) return;
    const eased = Math.min(1, progress / 0.18);
    overlay.style.opacity = String(eased);
    overlay.style.transform = `translate3d(0, ${18 * (1 - eased)}px, 0)`;
  };

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.parentElement?.getBoundingClientRect();
    if (!rect) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    if (currentFrame >= 0) drawFrame(currentFrame);
  };

  const drawFrame = (index: number) => {
    const img = images[index];
    if (!img?.complete) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = cw / ch;
    let dw: number;
    let dh: number;
    let dx: number;
    let dy: number;

    if (ir > cr) {
      dh = ch;
      dw = dh * ir;
      dx = (cw - dw) / 2;
      dy = 0;
    } else {
      dw = cw;
      dh = dw / ir;
      dx = 0;
      dy = (ch - dh) / 2;
    }

    dw *= FRAME_ZOOM;
    dh *= FRAME_ZOOM;
    dx = (cw - dw) / 2;
    dy = (ch - dh) / 2;

    ctx.drawImage(img, dx, dy, dw, dh);
    currentFrame = index;
  };

  const onResize = () => resizeCanvas();

  const loadFrames = async () => {
    try {
      const res = await fetch('/editorial-scroll-frames/manifest.json');
      if (res.ok) {
        const manifest = (await res.json()) as {count?: number};
        if (manifest.count) frameCount = manifest.count;
      }
    } catch {
      /* defaults */
    }

    images = await Promise.all(
      Array.from({length: frameCount}, (_, i) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = framePath(i + 1);
        return new Promise<HTMLImageElement>((resolve, reject) => {
          img.onload = () => resolve(img);
          img.onerror = reject;
        });
      }),
    );

    resizeCanvas();
    drawFrame(0);
    updateOverlay(reduced ? 1 : 0);

    if (!reduced) {
      scrollTrigger = ScrollTrigger.create({
        trigger: wrap,
        /* Begin slightly before the section fully enters so motion is visible immediately. */
        start: 'top 115%',
        end: 'bottom top',
        scrub: 0.45,
        onUpdate: (self) => {
          const index = Math.min(
            frameCount - 1,
            Math.max(0, Math.round(self.progress * (frameCount - 1))),
          );
          if (index !== currentFrame) drawFrame(index);
          updateOverlay(self.progress);
        },
      });
    }

    ScrollTrigger.refresh();
  };

  void loadFrames().catch((err) => {
    console.warn('[editorial-scroll-sequence] Failed to load frames', err);
  });

  window.addEventListener('resize', onResize);

  return () => {
    scrollTrigger?.kill();
    window.removeEventListener('resize', onResize);
  };
}
