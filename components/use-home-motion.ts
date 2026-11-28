'use client';

import type { RefObject } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Set up homepage scroll animations and clean them up across breakpoints and routes. */
export function useHomeMotion(container: RefObject<HTMLDivElement | null>) {
  useGSAP(() => {
    const element = container.current;
    if (!element) return;
    const root = element;

    const media = gsap.matchMedia();
    let mounted = true;

    media.add({
      desktop: '(min-width: 821px)',
      mobile: '(max-width: 820px)',
      coarsePointer: '(pointer: coarse)',
      roomy: '(min-height: 34rem)',
      reduceMotion: '(prefers-reduced-motion: reduce)',
    }, context => {
      const { desktop, mobile, coarsePointer, roomy, reduceMotion } = context.conditions!;
      // Reverting the previous match restores the original, fully readable page.
      if (reduceMotion) return;

      const select = (selector: string) => gsap.utils.toArray<HTMLElement>(selector, root);
      const distance = desktop ? 30 : 18;
      const revealGroups: { targets: HTMLElement[]; tween: gsap.core.Tween }[] = [];

      gsap.to(select('.home-scroll-progress'), {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: { id: 'home-reading-progress', trigger: root, start: 0, end: 'max', scrub: true },
      });

      const hero = root.querySelector<HTMLElement>('.pottery-hero');
      const content = root.querySelector<HTMLElement>('.home-content');
      const heritage = content?.querySelector<HTMLElement>('.heritage-stage');
      const afterHeritage = heritage?.nextElementSibling;
      const flights = select('.pottery-hero-flight');
      if (hero && content && flights.length) {
        const syncFlightState = (trigger: ScrollTrigger) => {
          hero.toggleAttribute('data-flight-complete', trigger.progress === 1);
        };
        // Keep scroll transforms on a separate wrapper from hover and pointer motion.
        gsap.timeline({
          scrollTrigger: {
            id: 'home-hero-flight',
            trigger: root,
            start: 'top top',
            endTrigger: content,
            end: 'top 44%',
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: syncFlightState,
            onRefresh: syncFlightState,
          },
        })
          .to(flights, {
            x: (_, piece: HTMLElement) => Number(piece.dataset.flight) * hero.clientWidth,
            y: (_, piece: HTMLElement) => hero.clientHeight * (Number(piece.dataset.flight) > 0 ? -.07 : -.12),
            rotation: (_, piece: HTMLElement) => Number(piece.dataset.flight) * 15,
            duration: 1,
            ease: 'power1.inOut',
          }, 0)
          .to(flights, { autoAlpha: 0, duration: .3, ease: 'power1.in' }, .7);
      }

      function reveal(triggerSelector: string, targetSelector: string, stagger = 0.1) {
        const trigger = root.querySelector<HTMLElement>(triggerSelector);
        const targets = select(targetSelector);
        // Scroll restoration / hash links must not hide content already above the reader.
        if (!trigger || !targets.length || trigger.getBoundingClientRect().bottom <= 0) return;

        const tween = gsap.fromTo(targets,
          // Keep offscreen links focusable; focusin completes their reveal immediately.
          { opacity: 0, y: distance },
          {
            opacity: 1, y: 0, duration: 1.2, stagger, ease: 'power2.out',
            scrollTrigger: {
              trigger,
              start: 'clamp(top 88%)',
              once: true,
            },
          });
        revealGroups.push({ targets, tween });
      }

      const process = root.querySelector<HTMLElement>('.process-section');
      const stage = process?.querySelector<HTMLElement>('.process-stage');
      const slots = select('.process-cards > li');
      const entranceDuration = .88;
      let processMotion: gsap.core.Timeline | undefined;

      if (roomy && process && stage && slots.length) {
        process.setAttribute('data-side-entry', '');
        const stickyTop = () => Number.parseFloat(getComputedStyle(stage).top) || 0;
        const timeline = gsap.timeline({
          scrollTrigger: {
            id: 'home-process-cards',
            trigger: process,
            start: 'top 33%',
            end: () => `bottom ${stage.offsetHeight + stickyTop()}px`,
            scrub: true,
            invalidateOnRefresh: true,
          },
        });
        processMotion = timeline;

        slots.forEach((slot, index) => {
          const card = slot.querySelector('.process-card');
          if (!card) return;
          const direction = index % 2 ? 1 : -1;
          timeline.fromTo(card,
            {
              x: () => direction * ((document.documentElement.clientWidth + slot.offsetWidth) / 2 + 48),
              y: desktop ? 18 : 10,
              rotation: direction * (desktop ? 6 : 4),
            },
            { x: 0, y: 0, rotation: 0, duration: entranceDuration, ease: 'sine.inOut' },
            index);
        });
        // Keep the completed stack in view before the sticky stage releases.
        timeline.to({}, { duration: .55 });
      }

      reveal('.heritage-stage', '.heritage-copy > *', 0.12);
      reveal('.process-section', '.process-heading > *', 0.1);
      reveal('.featured-section', '.featured-intro', 0);
      reveal('.featured-carousel', '.featured-carousel', 0);
      reveal('.featured-controls', '.featured-controls', 0);
      reveal('.discovery-section', '.discovery-card', 0.12);
      reveal('.bulk-section', '.bulk-content > *', 0.1);
      reveal('.bulk-section', '.bulk-visual', 0);

      // Mobile toolbar changes can resize these sections without refreshing ScrollTrigger.
      const viewportObserver = mobile || coarsePointer ? new ResizeObserver(() => ScrollTrigger.refresh(true)) : undefined;
      if (hero) viewportObserver?.observe(hero, { box: 'border-box' });
      if (heritage) viewportObserver?.observe(heritage, { box: 'border-box' });

      let focusFrame = 0;
      const revealFocused = (event: FocusEvent) => {
        const target = event.target;
        if (!(target instanceof HTMLElement)) return;
        for (const group of revealGroups) {
          if (group.targets.some(item => item.contains(target))) group.tween.progress(1);
        }
        if (!target.matches(':focus-visible')) return;

        const slot = target.closest<HTMLElement>('.process-cards > li');
        const step = slot ? slots.indexOf(slot) : -1;
        if (step >= 0 && processMotion?.scrollTrigger) {
          const timeline = processMotion;
          const trigger = processMotion.scrollTrigger;
          cancelAnimationFrame(focusFrame);
          focusFrame = requestAnimationFrame(() => {
            if (document.activeElement !== target) return;
            const time = timeline.time();
            if (time >= step + entranceDuration && (step === slots.length - 1 || time < step + 1)) return;
            const progress = (step + .92) / timeline.duration();
            window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * progress, behavior: 'instant' });
          });
          return;
        }
        if (heritage?.contains(target) && afterHeritage) {
          cancelAnimationFrame(focusFrame);
          focusFrame = requestAnimationFrame(() => {
            if (document.activeElement !== target) return;
            const paperEdge = Number.parseFloat(getComputedStyle(afterHeritage, '::before').height) || 0;
            const visibleBottom = Math.min(window.innerHeight, afterHeritage.getBoundingClientRect().top - paperEdge);
            if (target.getBoundingClientRect().bottom > visibleBottom) {
              window.scrollTo({ top: window.scrollY + heritage.getBoundingClientRect().top, behavior: 'instant' });
            }
          });
        }
      };
      root.addEventListener('focusin', revealFocused);
      return () => {
        viewportObserver?.disconnect();
        cancelAnimationFrame(focusFrame);
        root.removeEventListener('focusin', revealFocused);
        hero?.removeAttribute('data-flight-complete');
        process?.removeAttribute('data-side-entry');
      };
    }, root);

    // Web-font loading can change line wrapping and therefore trigger positions.
    const refresh = () => { if (mounted) ScrollTrigger.refresh(); };
    void document.fonts.ready.then(refresh);
    window.addEventListener('load', refresh, { once: true });

    // The process stage can change the position of sections below it during hydration.
    const hash = window.location.hash;
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    const anchorFrame = target && root.contains(target) ? requestAnimationFrame(() => {
      if (window.location.hash !== hash) return;
      refresh();
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
      ScrollTrigger.update();
    }) : 0;

    return () => {
      mounted = false;
      cancelAnimationFrame(anchorFrame);
      window.removeEventListener('load', refresh);
      media.revert();
    };
  }, { scope: container });
}
