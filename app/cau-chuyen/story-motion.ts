'use client';

import type { RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, useGSAP);

export function useStoryMotion(
  container: RefObject<HTMLElement | null>,
  setScene: (index: number) => void,
  setClay: (index: number) => void,
  setFiring: (index: number) => void,
) {
  useGSAP(() => {
    const root = container.current;
    if (!root) return;

    const scenes = Array.from(root.querySelectorAll<HTMLElement>('[data-story-scene]'));
    const nav = root.querySelector<HTMLElement>('[data-story-index]')!;
    const topbar = root.parentElement?.querySelector<HTMLElement>('.site-header');
    const navigationHeight = () => nav.offsetHeight + (topbar?.offsetHeight ?? 0);
    const [opening, village, shaping, ornament, kiln, family] = scenes;
    const media = gsap.matchMedia();
    let mounted = true;

    media.add({
      desktop: '(min-width: 821px)',
      roomy: '(min-height: 670px)',
      reduced: '(prefers-reduced-motion: reduce)',
      all: 'all',
    }, context => {
      const { desktop, roomy, reduced } = context.conditions!;

      if (!reduced) {
        const openingStage = opening.querySelector<HTMLElement>('[data-story-stage]')!;
        const title = opening.querySelector('[data-opening-title]');
        const pinOpening = desktop && roomy;

        const openingMotion = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: opening,
            start: 'top top',
            end: pinOpening ? '+=33%' : 'bottom top',
            pin: pinOpening ? openingStage : false,
            scrub: 0.6,
          },
        });
        openingMotion.to(openingStage, { '--opening-zoom': 1.09 }, 0)
          .fromTo(title, { yPercent: 3, opacity: 0.88 }, { yPercent: -8, opacity: 1 }, 0);

        const villageMotion = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: village, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        });
        villageMotion
          .fromTo('[data-village-landscape]', { scale: 1.11, yPercent: -3 }, { scale: 1.01, yPercent: 3 }, 0)
          .fromTo('[data-village-detail]', { y: desktop ? 38 : 14, opacity: 0.75 }, { y: desktop ? -32 : -12, opacity: 1 }, 0);

        function scrubPhotos(scene: HTMLElement, count: number, select: (index: number) => void, distance: string) {
          const stage = scene.querySelector<HTMLElement>('[data-story-stage]')!;
          const canPin = roomy && stage.offsetHeight <= window.innerHeight - navigationHeight() + 2;
          const playhead = { progress: 0 };
          let frame = 0;

          const animation = gsap.timeline({
            scrollTrigger: {
              trigger: scene,
              start: canPin ? () => `top ${navigationHeight()}px` : 'top 72%',
              end: canPin ? distance : 'bottom 38%',
              pin: canPin ? stage : false,
              scrub: 0.35,
            },
          });
          return animation.to(playhead, {
            progress: 1,
            duration: 1,
            ease: 'none',
            onUpdate: () => {
              const next = Math.round(playhead.progress * (count - 1));
              if (next === frame) return;
              frame = next;
              select(frame);
            },
          });
        }

        scrubPhotos(shaping, 3, setClay, desktop ? '+=88%' : '+=56%');

        const ornamentMotion = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: ornament, start: 'top 86%', end: 'center 44%', scrub: 0.65 },
        });
        ornamentMotion
          .fromTo('[data-ornament-photo]', { scale: 1.03 }, { scale: 1.18 }, 0)
          .fromTo('[data-ornament-ink]', { '--ink-offset': 1 }, { '--ink-offset': 0 }, 0);

        const firing = scrubPhotos(kiln, 2, setFiring, desktop ? '+=92%' : '+=60%');
        firing.fromTo('[data-kiln-glow]', { opacity: 0.3 }, { opacity: 0.72, duration: 0.5, yoyo: true, repeat: 1 }, 0);

        gsap.fromTo('[data-family-portrait]', { clipPath: 'inset(7% 0 7% 0)', opacity: 0.65 }, {
          clipPath: 'inset(0% 0 0% 0)', opacity: 1, duration: 0.9, stagger: 0.19, ease: 'power2.out',
          scrollTrigger: { trigger: family, start: 'top 65%', once: true },
        });
      }

      scenes.forEach((scene, index) => {
        ScrollTrigger.create({
          trigger: scene,
          start: 'top 49%',
          end: 'bottom 49%',
          onToggle: self => { if (self.isActive) setScene(index); },
          onRefresh: self => { if (self.isActive) setScene(index); },
        });
      });
    }, root);

    const refresh = () => { if (mounted) ScrollTrigger.refresh(); };
    void document.fonts.ready.then(refresh);

    // The native fragment jump may happen before ScrollTrigger adds pin spacing.
    const initialHash = window.location.hash;
    const target = [...scenes, nav].find(element => `#${element.id}` === initialHash);
    const frame = target ? requestAnimationFrame(() => {
      if (window.location.hash !== initialHash) return;
      refresh();
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      ScrollTrigger.update();
    }) : null;

    return () => {
      mounted = false;
      if (frame !== null) cancelAnimationFrame(frame);
      media.revert();
    };
  }, { scope: container });
}
