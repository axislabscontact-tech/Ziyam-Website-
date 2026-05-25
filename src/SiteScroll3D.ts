/**
 * Homepage scroll motion — Collections reveal + scroll-driven Gemstones tabs.
 * @license SPDX-License-Identifier: Apache-2.0
 */

import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {ScrollToPlugin} from 'gsap/ScrollToPlugin';
import {initEditorialScrollSequence} from './editorialScrollSequence';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

const EASE_OUT = 'power3.out';
const EASE_IO = 'power2.inOut';

const gemBgLabel = (tab: HTMLButtonElement) =>
  tab.textContent?.replace(/\s+/g, ' ').trim().toUpperCase() ?? '';

/** Scale long names so they fit the decorative background. */
const gemBgScale = (label: string) => {
  if (label.length <= 6) return 1;
  if (label.length <= 9) return 0.78;
  return 0.62;
};

function refreshOnImages(): void {
  const refresh = () => ScrollTrigger.refresh();
  document.querySelectorAll('img').forEach((img) => {
    if (img instanceof HTMLImageElement && !img.complete) {
      img.addEventListener('load', refresh, {once: true});
    }
  });
}

/** Pixels per second (GSAP ticker delta is in ms, not seconds). */
const MARQUEE_SPEED_PX = 10;

/** Seamless hero ticker — fills the bar with clones and scrolls continuously (no loop jump). */
function buildHeroMarquee(): (() => void) | undefined {
  const wrap = document.querySelector<HTMLElement>('.hero-bottom-marquee');
  const track = wrap?.querySelector<HTMLElement>('.marquee-track');
  const template = track?.querySelector<HTMLElement>('[data-marquee-unit], .marquee-segment');
  if (!wrap || !track || !template) return;

  const unitMarkup = template.innerHTML;
  let unitWidth = 0;
  let offset = 0;
  let resizeTimer: ReturnType<typeof setTimeout> | undefined;
  let tickerFn: ((time: number, deltaTime: number) => void) | null = null;

  const rebuild = () => {
    if (tickerFn) gsap.ticker.remove(tickerFn);
    tickerFn = null;
    offset = 0;
    gsap.set(track, {x: 0});

    track.innerHTML = '';
    const addUnit = () => {
      const seg = document.createElement('div');
      seg.className = 'marquee-segment';
      seg.innerHTML = unitMarkup;
      if (track.children.length > 0) seg.setAttribute('aria-hidden', 'true');
      track.appendChild(seg);
    };

    addUnit();
    unitWidth = Math.ceil((track.children[0] as HTMLElement).offsetWidth);
    if (!unitWidth) return;

    const minWidth = wrap.clientWidth + unitWidth * 2;
    while (track.scrollWidth < minWidth) addUnit();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      while (track.children.length > 1) track.lastElementChild?.remove();
      return;
    }

    tickerFn = (_time: number, deltaMs: number) => {
      const dt = (deltaMs > 0 ? deltaMs : 16.67) / 1000;
      offset += MARQUEE_SPEED_PX * dt;
      if (offset >= unitWidth) offset %= unitWidth;
      gsap.set(track, {x: -offset});
    };
    gsap.ticker.add(tickerFn);
  };

  rebuild();

  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(rebuild, 150);
  };
  window.addEventListener('resize', onResize);

  return () => {
    if (tickerFn) gsap.ticker.remove(tickerFn);
    clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
  };
}

/** Transparent nav over hero; frosted bar once the user scrolls. */
function buildNavScroll(): (() => void) | undefined {
  const nav = document.querySelector<HTMLElement>('nav');
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!nav || !hero) return;

  nav.classList.remove('scrolled');

  const st = ScrollTrigger.create({
    trigger: hero,
    start: 'top top',
    end: 'bottom top',
    onLeave: () => nav.classList.add('scrolled'),
    onEnterBack: () => nav.classList.remove('scrolled'),
  });

  return () => {
    st.kill();
    nav.classList.remove('scrolled');
  };
}

function revealCollTile(cell: HTMLElement): void {
  const isTextTile = cell.classList.contains('coll-text');
  const label = cell.querySelector<HTMLElement>('.coll-overlay, .coll-text-inner');

  if (isTextTile && label) {
    gsap.from(label, {
      y: 56,
      opacity: 0,
      duration: 1.05,
      ease: EASE_OUT,
      scrollTrigger: {
        trigger: cell,
        start: 'top 88%',
        toggleActions: 'play none none none',
        once: true,
      },
    });
    return;
  }

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: cell,
      start: 'top 90%',
      toggleActions: 'play none none none',
      once: true,
    },
  });

  tl.fromTo(
    cell,
    {clipPath: 'inset(100% 0% 0% 0%)'},
    {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: EASE_IO},
    0,
  );

  if (label) {
    tl.fromTo(label, {y: 14, opacity: 0}, {y: 0, opacity: 1, duration: 0.7, ease: EASE_OUT}, '-=0.5');
  }
}

function buildCollectionsScroll(): void {
  const section = document.querySelector<HTMLElement>('.collections');
  const header = document.querySelector<HTMLElement>('.collections .collections-header');
  const footer = document.querySelector<HTMLElement>('.collections .collections-footer');
  const label = header?.querySelector<HTMLElement>('.section-label');
  const title = header?.querySelector<HTMLElement>('h2');

  if (!section || !header || !footer) return;

  if (label && title) {
    gsap.from([label, title], {
      y: 36,
      opacity: 0,
      duration: 1,
      stagger: 0.14,
      ease: EASE_OUT,
      scrollTrigger: {
        trigger: header,
        start: 'top 86%',
        toggleActions: 'play none none none',
        once: true,
      },
    });
  }

  const tileOrder = [
    '.coll-left',
    '.coll-top-right',
    '.coll-bottom-right',
    '.coll-text',
  ];
  tileOrder.forEach((selector) => {
    const cell = section.querySelector<HTMLElement>(selector);
    if (cell) revealCollTile(cell);
  });

  gsap.from(footer, {
    y: 16,
    opacity: 0,
    duration: 0.85,
    ease: EASE_OUT,
    scrollTrigger: {
      trigger: footer,
      start: 'top 94%',
      toggleActions: 'play none none none',
      once: true,
    },
  });
}

function splitProductsHeading(title: HTMLElement): HTMLElement[] {
  const text = title.textContent?.trim() ?? '';
  title.textContent = '';
  title.setAttribute('aria-label', text);

  const inners: HTMLElement[] = [];
  text.split(/(\s+)/).forEach((part) => {
    if (!part.trim()) {
      title.appendChild(document.createTextNode(part));
      return;
    }
    const mask = document.createElement('span');
    mask.className = 'products-title-mask';
    const inner = document.createElement('span');
    inner.className = 'products-title-inner';
    inner.textContent = part;
    mask.appendChild(inner);
    title.appendChild(mask);
    inners.push(inner);
  });

  return inners;
}

function addProdReveal(
  tl: gsap.core.Timeline,
  item: HTMLElement,
  position: number | string,
  fromX = 0,
): void {
  const imgBox = item.querySelector<HTMLElement>('.prod-img-box');
  const img = item.querySelector<HTMLImageElement>('.prod-img-box img');
  const name = item.querySelector<HTMLElement>('.prod-info-below .name');
  const price = item.querySelector<HTMLElement>('.prod-info-below .price');
  if (!imgBox) return;

  gsap.set(imgBox, {clipPath: 'inset(100% 0% 0% 0%)', x: fromX});
  if (img) gsap.set(img, {scale: 1.16, y: 32});
  if (name) gsap.set(name, {yPercent: 108, opacity: 0});
  if (price) gsap.set(price, {y: 14, opacity: 0});

  tl.fromTo(
    imgBox,
    {clipPath: 'inset(100% 0% 0% 0%)', x: fromX},
    {clipPath: 'inset(0% 0% 0% 0%)', x: 0, duration: 1.28, ease: EASE_IO},
    position,
  );

  if (img) {
    tl.fromTo(
      img,
      {scale: 1.16, y: 32},
      {scale: 1, y: 0, duration: 1.45, ease: EASE_OUT},
      typeof position === 'number' ? position + 0.1 : `${position}+=0.1`,
    );
  }

  if (name) {
    tl.fromTo(
      name,
      {yPercent: 108, opacity: 0},
      {yPercent: 0, opacity: 1, duration: 0.82, ease: EASE_OUT},
      typeof position === 'number' ? position + 0.42 : `${position}+=0.42`,
    );
  }

  if (price) {
    tl.fromTo(
      price,
      {y: 14, opacity: 0},
      {y: 0, opacity: 1, duration: 0.68, ease: EASE_OUT},
      typeof position === 'number' ? position + 0.58 : `${position}+=0.58`,
    );
  }
}

function bindProdParallax(item: HTMLElement): void {
  const img = item.querySelector<HTMLImageElement>('.prod-img-box img');
  if (!img) return;

  gsap.fromTo(
    img,
    {y: -22},
    {
      y: 22,
      ease: 'none',
      scrollTrigger: {
        trigger: item,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.55,
      },
    },
  );
}

function buildProductsScroll(): void {
  const section = document.querySelector<HTMLElement>('.products');
  const header = section?.querySelector<HTMLElement>('.products-header');
  const label = header?.querySelector<HTMLElement>('.section-label');
  const title = header?.querySelector<HTMLElement>('h2');
  const gridR1 = section?.querySelector<HTMLElement>('.prod-grid-r1');
  const gridR2 = section?.querySelector<HTMLElement>('.prod-grid-r2');
  const footer = section?.querySelector<HTMLElement>('.products-footer');
  const viewAll = footer?.querySelector<HTMLElement>('.view-all');

  if (!section || !header || !title) return;

  let rule = header.querySelector<HTMLElement>('.products-header-rule');
  if (!rule) {
    rule = document.createElement('span');
    rule.className = 'products-header-rule';
    rule.setAttribute('aria-hidden', 'true');
    header.appendChild(rule);
  }

  const titleWords = splitProductsHeading(title);

  if (label) gsap.set(label, {y: 28, opacity: 0, letterSpacing: '0.42em'});
  gsap.set(titleWords, {yPercent: 115, rotate: 3});
  gsap.set(rule, {scaleX: 0, transformOrigin: 'left center'});

  const headerTl = gsap.timeline({
    scrollTrigger: {
      trigger: header,
      start: 'top 82%',
      toggleActions: 'play none none none',
      once: true,
    },
  });

  if (label) {
    headerTl.to(
      label,
      {y: 0, opacity: 1, letterSpacing: '0.22em', duration: 1.05, ease: EASE_OUT},
      0,
    );
  }

  headerTl.to(
    titleWords,
    {yPercent: 0, rotate: 0, duration: 1.15, stagger: 0.14, ease: EASE_IO},
    0.18,
  );

  headerTl.to(rule, {scaleX: 1, duration: 0.95, ease: EASE_IO}, 0.42);

  const r1Left = section.querySelector<HTMLElement>('.prod-r1-left');
  const r1Right = section.querySelector<HTMLElement>('.prod-r1-right');

  if (gridR1 && (r1Left || r1Right)) {
    const r1Tl = gsap.timeline({
      scrollTrigger: {
        trigger: gridR1,
        start: 'top 80%',
        toggleActions: 'play none none none',
        once: true,
      },
    });

    if (r1Left) addProdReveal(r1Tl, r1Left, 0, -56);
    if (r1Right) addProdReveal(r1Tl, r1Right, 0.22, 56);
  }

  if (gridR2) {
    const r2Items = gsap.utils.toArray<HTMLElement>('.prod-grid-r2 .prod-item', section);
    const r2Tl = gsap.timeline({
      scrollTrigger: {
        trigger: gridR2,
        start: 'top 84%',
        toggleActions: 'play none none none',
        once: true,
      },
    });

    r2Items.forEach((item, i) => {
      const fromX = i === 0 ? -32 : i === r2Items.length - 1 ? 32 : 0;
      addProdReveal(r2Tl, item, i * 0.18, fromX);
    });
  }

  [r1Left, r1Right].forEach((item) => {
    if (item) bindProdParallax(item);
  });

  if (footer && viewAll) {
    let footerLine = footer.querySelector<HTMLElement>('.products-footer-line');
    if (!footerLine) {
      footerLine = document.createElement('span');
      footerLine.className = 'products-footer-line';
      footerLine.setAttribute('aria-hidden', 'true');
      footer.insertBefore(footerLine, viewAll);
    }

    gsap.set(viewAll, {y: 22, opacity: 0});
    gsap.set(footerLine, {scaleX: 0, transformOrigin: 'right center'});

    const footerTl = gsap.timeline({
      scrollTrigger: {
        trigger: footer,
        start: 'top 90%',
        toggleActions: 'play none none none',
        once: true,
      },
    });

    if (footerLine) {
      footerTl.to(footerLine, {scaleX: 1, duration: 0.85, ease: EASE_IO}, 0);
    }
    footerTl.to(viewAll, {y: 0, opacity: 1, duration: 0.9, ease: EASE_OUT}, 0.12);
  }
}

type GemController = {
  tabs: HTMLButtonElement[];
  steps: number;
  activateGem: (index: number, animate: boolean) => void;
};

function createGemController(section: HTMLElement): GemController | null {
  const tabs = gsap.utils.toArray<HTMLButtonElement>('.gemstones .gem-item', section);
  const desc = section.querySelector<HTMLElement>('.gem-desc');
  const bgWord = section.querySelector<HTMLElement>('.gem-bg-word');
  const panel = document.getElementById('gemstones-panel');
  const imgContainer = section.querySelector<HTMLElement>('.gemstones-panel .img-container');
  const imgPrimary = section.querySelector<HTMLImageElement>('.gem-portrait-img');

  if (!tabs.length || !desc || !imgContainer || !imgPrimary || !bgWord) return null;

  gsap.set(bgWord, {xPercent: -50, yPercent: -50, transformOrigin: '50% 50%'});

  const updateBgWord = (label: string, animated: boolean) => {
    const scale = gemBgScale(label);

    if (!animated) {
      gsap.killTweensOf(bgWord);
      bgWord.textContent = label;
      gsap.set(bgWord, {opacity: 1, scale, xPercent: -50, yPercent: -50});
      return;
    }

    gsap.killTweensOf(bgWord);
    gsap
      .timeline()
      .to(bgWord, {
        opacity: 0.3,
        scale: scale * 0.94,
        xPercent: -50,
        yPercent: -52,
        duration: 0.1,
        ease: 'power2.in',
      })
      .call(() => {
        bgWord.textContent = label;
      })
      .to(bgWord, {
        opacity: 1,
        scale,
        xPercent: -50,
        yPercent: -50,
        duration: 0.16,
        ease: 'power2.out',
      });
  };

  imgContainer.querySelector('.gem-portrait-img--alt')?.remove();

  const imgSecondary = imgPrimary.cloneNode(true) as HTMLImageElement;
  imgSecondary.classList.add('gem-portrait-img--alt');
  imgSecondary.setAttribute('aria-hidden', 'true');
  imgContainer.appendChild(imgSecondary);

  gsap.set(imgPrimary, {opacity: 1, x: 0, scale: 1, zIndex: 2});
  gsap.set(imgSecondary, {opacity: 0, x: 0, scale: 1, zIndex: 1});

  let activeIndex = -1;
  let showingPrimary = true;
  let transitionTween: gsap.core.Timeline | null = null;

  const setTabState = (index: number) => {
    tabs.forEach((t, i) => {
      const selected = i === index;
      t.classList.toggle('active', selected);
      t.setAttribute('aria-selected', selected ? 'true' : 'false');
      t.setAttribute('tabindex', selected ? '0' : '-1');
    });

    const activeX = 44;
    const inactiveX = 0;

    tabs.forEach((t, i) => {
      const selected = i === index;
      gsap.to(t, {
        x: selected ? activeX : inactiveX,
        opacity: selected ? 1 : 0.38,
        duration: 0.42,
        ease: EASE_IO,
        overwrite: 'auto',
      });
    });
  };

  const applyGemContent = (index: number, animate: boolean, prevIndex: number) => {
    const tab = tabs[index];
    const src = tab.getAttribute('data-img');
    const alt = tab.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    const copy = tab.getAttribute('data-desc') ?? '';
    const bgLabel = gemBgLabel(tab);

    setTabState(index);
    if (panel && tab.id) panel.setAttribute('aria-labelledby', tab.id);

    if (!animate) {
      updateBgWord(bgLabel, false);
      transitionTween?.kill();
      gsap.killTweensOf([imgPrimary, imgSecondary, desc]);
      if (src) imgPrimary.src = src;
      imgPrimary.alt = alt;
      desc.textContent = copy;
      gsap.set(imgPrimary, {opacity: 1, x: 0, scale: 1, zIndex: 2});
      gsap.set(imgSecondary, {opacity: 0, x: 0, scale: 1, zIndex: 1});
      gsap.set(desc, {opacity: 1, y: 0, filter: 'blur(0px)'});
      showingPrimary = true;
      return;
    }

    const outgoing = showingPrimary ? imgPrimary : imgSecondary;
    const incoming = showingPrimary ? imgSecondary : imgPrimary;
    const direction = index > prevIndex ? 1 : -1;

    updateBgWord(bgLabel, true);
    transitionTween?.kill();
    gsap.killTweensOf([outgoing, incoming, desc]);

    if (src) {
      incoming.addEventListener('load', () => ScrollTrigger.refresh(), {once: true});
      incoming.src = src;
    }
    incoming.alt = alt;

    gsap.set(incoming, {
      zIndex: 3,
      opacity: 0,
      x: 36 * direction,
      scale: 1.06,
    });
    gsap.set(outgoing, {zIndex: 2});

    transitionTween = gsap.timeline({
      defaults: {ease: EASE_IO},
      onComplete: () => {
        showingPrimary = !showingPrimary;
        gsap.set([imgPrimary, imgSecondary], {clearProps: 'zIndex'});
        gsap.set(showingPrimary ? imgPrimary : imgSecondary, {zIndex: 2});
        gsap.set(showingPrimary ? imgSecondary : imgPrimary, {
          zIndex: 1,
          opacity: 0,
          x: 0,
          scale: 1,
        });
      },
    });

    transitionTween
      .to(
        outgoing,
        {opacity: 0, x: -28 * direction, scale: 1.03, duration: 0.42, ease: 'power2.in'},
        0,
      )
      .to(
        incoming,
        {opacity: 1, x: 0, scale: 1, duration: 0.62, ease: EASE_OUT},
        0.12,
      )
      .to(
        desc,
        {opacity: 0, y: -8, filter: 'blur(6px)', duration: 0.22, ease: 'power2.in'},
        0,
      )
      .call(() => {
        desc.textContent = copy;
      })
      .to(
        desc,
        {opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.48, ease: EASE_OUT},
        0.38,
      );
  };

  const activateGem = (index: number, animate: boolean) => {
    if (index < 0 || index >= tabs.length || index === activeIndex) return;
    const prev = activeIndex;
    activeIndex = index;
    applyGemContent(index, animate && prev >= 0, prev);
  };

  const steps = Math.max(tabs.length - 1, 1);
  return {tabs, steps, activateGem};
}

function buildGemstonesScroll(): void {
  const section = document.querySelector<HTMLElement>('.gemstones');
  if (!section) return;

  const gem = createGemController(section);
  if (!gem) return;

  const {tabs, steps, activateGem} = gem;
  const scrollSpanVh = steps * 85;

  const gemScroll = ScrollTrigger.create({
    id: 'gemstones-scroll',
    trigger: section,
    start: 'center 58%',
    end: `+=${scrollSpanVh}%`,
    pin: true,
    scrub: 0.4,
    anticipatePin: 1,
    invalidateOnRefresh: true,
    snap: {
      snapTo: 1 / steps,
      duration: {min: 0.12, max: 0.4},
      delay: 0.02,
      ease: 'power1.inOut',
    },
    onUpdate: (self) => {
      const index = Math.min(steps, Math.round(self.progress * steps));
      activateGem(index, true);
    },
  });

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
      const targetY = gemScroll.start + (gemScroll.end - gemScroll.start) * (i / steps);
      gsap.to(window, {
        scrollTo: targetY,
        duration: 0.85,
        ease: EASE_IO,
        overwrite: true,
      });
    });
  });

  gem.activateGem(0, false);
}

function buildGemstonesScrollMobile(): void {
  const section = document.querySelector<HTMLElement>('.gemstones');
  if (!section) return;

  const gem = createGemController(section);
  if (!gem) return;

  const {steps, activateGem} = gem;

  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    scrub: 0.5,
    onUpdate: (self) => {
      const index = Math.min(steps, Math.round(self.progress * steps));
      activateGem(index, true);
    },
  });

  gem.activateGem(0, false);
}

function buildDesktop(): (() => void) | undefined {
  refreshOnImages();
  const onResize = () => ScrollTrigger.refresh();
  window.addEventListener('resize', onResize);

  buildCollectionsScroll();
  buildGemstonesScroll();
  buildProductsScroll();

  ScrollTrigger.refresh();
  return () => window.removeEventListener('resize', onResize);
}

function buildMobile(): (() => void) | undefined {
  refreshOnImages();
  const onResize = () => ScrollTrigger.refresh();
  window.addEventListener('resize', onResize);

  const collections = document.querySelector<HTMLElement>('.collections');
  if (collections) {
    gsap.from(collections, {
      y: 36,
      opacity: 0,
      duration: 0.9,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: collections,
        start: 'top 90%',
        toggleActions: 'play none none none',
        once: true,
      },
    });
  }

  buildGemstonesScrollMobile();
  buildProductsScroll();

  ScrollTrigger.refresh();
  return () => window.removeEventListener('resize', onResize);
}

let scrollMotionTeardown: (() => void) | null = null;

/** Boot scroll motion for static homepage markup (lives outside #root). */
export function initSiteScrollMotion(): () => void {
  scrollMotionTeardown?.();

  const cleanupNav = buildNavScroll();
  const cleanupMarquee = buildHeroMarquee();
  const cleanupEditorial = initEditorialScrollSequence();
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 769px)', () => {
    return buildDesktop() ?? undefined;
  });

  mm.add('(prefers-reduced-motion: no-preference) and (max-width: 768px)', () => {
    return buildMobile() ?? undefined;
  });

  const refresh = () => ScrollTrigger.refresh(true);
  window.addEventListener('load', refresh, {once: true});
  window.addEventListener('resize', refresh);
  requestAnimationFrame(refresh);
  window.setTimeout(refresh, 100);
  window.setTimeout(refresh, 500);
  window.setTimeout(refresh, 1500);

  scrollMotionTeardown = () => {
    window.removeEventListener('resize', refresh);
    cleanupNav?.();
    cleanupMarquee?.();
    cleanupEditorial?.();
    mm.revert();
    ScrollTrigger.getAll().forEach((st) => st.kill());
    scrollMotionTeardown = null;
  };

  return scrollMotionTeardown;
}
