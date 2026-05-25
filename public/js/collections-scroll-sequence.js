/**
 * Collections hero — scroll-scrub frames (Collection hero section 2) + timed copy reveals.
 */
(function initCollectionsScrollSequence() {
  const wrap = document.getElementById('coll-hero-scroll-wrap');
  const canvas = document.getElementById('coll-scroll-canvas');
  if (!wrap || !canvas) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const copyBlocks =
    typeof gsap !== 'undefined'
      ? gsap.utils.toArray('[data-reveal-key]', wrap)
      : Array.from(wrap.querySelectorAll('[data-reveal-key]'));
  const ctx = canvas.getContext('2d', {alpha: false});

  /** Slight center zoom to crop edge letterboxing (black corners). */
  const FRAME_ZOOM = 1.045;

  const framePath = (index) =>
    `/collections-scroll-frames/frame_${String(index).padStart(4, '0')}.jpg`;

  let frameCount = 56;
  let revealAt = {
    catalogue: 0.05,
    collections: 0.34,
    intro: 0.5,
    explore: 0.64,
  };
  let images = [];
  let currentFrame = -1;

  const revealProgress = (el) => {
    const key = el.getAttribute('data-reveal-key');
    if (key && revealAt[key] != null) return revealAt[key];
    const legacy = el.getAttribute('data-reveal-at');
    return legacy != null ? parseFloat(legacy) : 0;
  };

  const updateCopy = (progress) => {
    copyBlocks.forEach((el) => {
      const at = revealProgress(el);
      const eased = progress <= at ? 0 : Math.min(1, (progress - at) / 0.12);
      el.style.opacity = String(eased);
      el.style.transform = `translate3d(0, ${22 * (1 - eased)}px, 0)`;
    });
  };

  const resizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    if (currentFrame >= 0) drawFrame(currentFrame);
  };

  const drawFrame = (index) => {
    const img = images[index];
    if (!img?.complete || !ctx) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = cw / ch;
    let dw;
    let dh;
    let dx;
    let dy;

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

  const loadFrames = async () => {
    try {
      const res = await fetch('/collections-scroll-frames/manifest.json');
      if (res.ok) {
        const manifest = await res.json();
        if (manifest.count) frameCount = manifest.count;
        if (manifest.reveals) revealAt = {...revealAt, ...manifest.reveals};
      }
    } catch {
      /* use defaults */
    }

    const loaded = await Promise.all(
      Array.from({length: frameCount}, (_, i) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = framePath(i + 1);
        return new Promise((resolve, reject) => {
          img.onload = () => resolve(img);
          img.onerror = reject;
        });
      }),
    );

    images = loaded;
    resizeCanvas();
    drawFrame(0);
    updateCopy(reduced ? 1 : 0);
  };

  const bindScroll = () => {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

    gsap.registerPlugin(ScrollTrigger);

    ScrollTrigger.create({
      trigger: wrap,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.45,
      onUpdate: (self) => {
        const index = Math.min(
          frameCount - 1,
          Math.max(0, Math.round(self.progress * (frameCount - 1))),
        );
        if (index !== currentFrame) drawFrame(index);
        updateCopy(self.progress);
      },
    });
  };

  loadFrames()
    .then(() => {
      if (reduced) return;
      bindScroll();
    })
    .catch((err) => {
      console.warn('[collections-scroll-sequence] Failed to load frames', err);
    });

  window.addEventListener('resize', resizeCanvas);
})();
