import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;

export function initDropOfArtMotion() {
  if (typeof window === 'undefined') return () => {};

  const nodes = [...document.querySelectorAll('[data-reveal]')];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    nodes.forEach((node) => node.classList.add('is-visible'));
    return () => {};
  }

  if (!registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }

  const scope = document.querySelector('.site') || document.body;
  const context = gsap.context(() => {
    nodes.forEach((node) => {
      if (node.classList.contains('is-visible')) return;
      const delay = Number.parseFloat(
        getComputedStyle(node).getPropertyValue('--reveal-delay')
      ) || 0;

      gsap.fromTo(
        node,
        { autoAlpha: 0, y: 22 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.88,
          delay: delay / 1000,
          ease: 'power3.out',
          clearProps: 'opacity,visibility,transform',
          onComplete: () => node.classList.add('is-visible'),
          scrollTrigger: {
            trigger: node,
            start: 'top 89%',
            once: true,
          },
        }
      );
    });

    document.querySelectorAll('.product-grid, .featured-vases-grid').forEach((grid) => {
      const cards = [...grid.querySelectorAll('.product-card')];
      if (!cards.length || cards.every((card) => card.dataset.motionShown === '1')) return;
      cards.forEach((card) => { card.dataset.motionShown = '1'; });
      gsap.fromTo(
        cards,
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.085,
          ease: 'power3.out',
          clearProps: 'opacity,visibility,transform',
          scrollTrigger: { trigger: grid, start: 'top 88%', once: true },
        }
      );
    });

    const heroStage = document.querySelector('.hero-vase-stage');
    if (heroStage) {
      gsap.to(heroStage, {
        y: -7,
        duration: 4.8,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    }
  }, scope);

  requestAnimationFrame(() => ScrollTrigger.refresh());
  return () => context.revert();
}
