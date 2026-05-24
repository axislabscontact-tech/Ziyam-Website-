import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {initSiteScrollMotion} from './SiteScroll3D';

let teardown: (() => void) | undefined;

function boot(): boolean {
  if (!document.getElementById('site-choreography')) return false;

  try {
    teardown?.();
    teardown = initSiteScrollMotion();
    document.documentElement.dataset.scrollMotion = 'ready';
    return true;
  } catch (err) {
    document.documentElement.dataset.scrollMotion = 'error';
    console.error('[maison scroll]', err);
    return false;
  }
}

function scheduleBoot(): void {
  if (boot()) {
    window.addEventListener('load', () => ScrollTrigger.refresh(true), {once: true});
    return;
  }
  requestAnimationFrame(scheduleBoot);
}

scheduleBoot();

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    teardown?.();
    teardown = undefined;
  });
  import.meta.hot.accept(() => scheduleBoot());
}
