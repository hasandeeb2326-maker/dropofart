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

    const galleryGrid = document.querySelector('.atelier-gallery-grid');
    if (galleryGrid) {
      const galleryCards = gsap.utils.toArray('.atelier-gallery-card');
      gsap.fromTo(galleryCards,
        { autoAlpha: 0, y: 34, rotate: (index) => (index % 2 ? 1.2 : -1.2) },
        { autoAlpha: 1, y: 0, rotate: 0, duration: 0.9, stagger: 0.11, ease: 'power3.out',
          clearProps: 'opacity,visibility,transform',
          scrollTrigger: { trigger: galleryGrid, start: 'top 82%', once: true } }
      );
    }

    const occasionGrid = document.querySelector('.occasion-guide-grid');
    if (occasionGrid) {
      const occasionTiles = gsap.utils.toArray('.occasion-tile');
      gsap.fromTo(occasionTiles, { autoAlpha: 0, y: 22 },
        { autoAlpha: 1, y: 0, duration: 0.65, stagger: 0.065, ease: 'power2.out',
          clearProps: 'opacity,visibility,transform',
          scrollTrigger: { trigger: occasionGrid, start: 'top 84%', once: true } }
      );
    }

    const trustPanel = document.querySelector('.trust-panel');
    if (trustPanel) {
      gsap.fromTo('.trust-item', { autoAlpha: 0, y: 15 },
        { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1, ease: 'power2.out',
          clearProps: 'opacity,visibility,transform',
          scrollTrigger: { trigger: trustPanel, start: 'top 88%', once: true } }
      );
    }

    const heroPhotos = gsap.utils.toArray('.vase-photo');
    if (heroPhotos.length) {
      heroPhotos.forEach((photo, index) => {
        gsap.to(photo, {
          y: index === 1 ? -16 : -9,
          ease: 'none',
          scrollTrigger: { trigger: '.luxury-hero', start: 'top top', end: 'bottom top', scrub: 1.4 },
        });
      });
    }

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
