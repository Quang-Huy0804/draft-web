'use client';

import { useRef, type CSSProperties } from 'react';
import Image from 'next/image';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') gsap.registerPlugin(useGSAP);

const artwork = [
  { name: 'trail', file: '11-dai-men-duoi', width: 717, height: 178, depth: .35, flight: .68 },
  { name: 'left-glaze', file: '10-dai-men-trai', width: 325, height: 224, depth: .45, flight: -.48 },
  { name: 'wheel', file: '03-ban-xoay', width: 305, height: 308, depth: .65, flight: -.43 },
  { name: 'clay', file: '05-dat-set', width: 413, height: 288, depth: .9, flight: -.42 },
  { name: 'kiln', file: '04-lo-nung', width: 439, height: 423, depth: .72, flight: .44 },
  { name: 'raw-vase', file: '02-binh-dat-set', width: 290, height: 355, depth: 1.05, flight: -.57 },
  { name: 'droplets', file: '12-giot-men', width: 210, height: 163, depth: 1.25, flight: .52 },
  { name: 'right-glaze', file: '09-dai-men-cong', width: 292, height: 404, depth: .82, flight: .58 },
  { name: 'vase', file: '01-binh-men-lam', width: 493, height: 784, depth: 1.12, flight: -.73 },
  { name: 'tool', file: '06-dung-cu-gom', width: 319, height: 201, depth: 1.18, flight: -.53 },
  { name: 'cloud-shard', file: '07-manh-gom-hoa-tiet-may', width: 254, height: 223, depth: 1.42, flight: .33 },
  { name: 'lotus-shard', file: '08-manh-gom-hoa-sen', width: 247, height: 251, depth: 1.31, flight: .49 },
];

const mediaPath = '/media/pottery-hero';

export default function PotteryHero() {
  const container = useRef<HTMLElement>(null);

  useGSAP(() => {
    const section = container.current;
    if (!section) return;

    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const observer = new IntersectionObserver(([entry]) => {
        section.toggleAttribute('data-floating', entry.isIntersecting);
      });
      observer.observe(section);
      return () => {
        observer.disconnect();
        section.removeAttribute('data-floating');
      };
    }, section);

    media.add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
      const layers = Array.from(section.querySelectorAll<HTMLElement>('.pottery-hero-layer'), (element) => ({
        element,
        depth: Number(element.dataset.depth),
        x: gsap.quickTo(element, 'x', { duration: .65, ease: 'power3.out' }),
        y: gsap.quickTo(element, 'y', { duration: .65, ease: 'power3.out' }),
      }));
      let hovered: typeof layers[number] | undefined;

      function setHovered(element: HTMLElement | null) {
        if (element === (hovered?.element ?? null)) return;

        hovered?.element.removeAttribute('data-hovered');
        hovered = layers.find(layer => layer.element === element);
        if (!hovered) return;

        hovered.x.tween.pause();
        hovered.y.tween.pause();
        hovered.element.setAttribute('data-hovered', '');
      }

      const move = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        const target = event.target instanceof Element
          ? event.target.closest<HTMLElement>('.pottery-hero-layer')
          : null;
        setHovered(target);

        const bounds = section.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
        const y = (event.clientY - bounds.top) / bounds.height * 2 - 1;
        for (const layer of layers) {
          if (layer === hovered) continue;
          layer.x(x * layer.depth * 26);
          layer.y(y * layer.depth * 17);
        }
      };

      function reset() {
        setHovered(null);
        for (const layer of layers) {
          layer.x(0);
          layer.y(0);
        }
      }

      const clearHover = () => setHovered(null);
      section.addEventListener('pointermove', move, { passive: true });
      section.addEventListener('pointerleave', reset);
      section.addEventListener('pointercancel', reset);
      window.addEventListener('scroll', clearHover, { passive: true });
      return () => {
        section.removeEventListener('pointermove', move);
        section.removeEventListener('pointerleave', reset);
        section.removeEventListener('pointercancel', reset);
        window.removeEventListener('scroll', clearHover);
        clearHover();
      };
    }, section);
    return () => media.revert();
  }, { scope: container });

  return (
    <section className="pottery-hero" ref={container} aria-labelledby="home-heading">
      <Image className="pottery-hero-background" src={`${mediaPath}/background.webp`} alt="" fill sizes="100vw" loading="eager" />
      <div className="pottery-hero-scene" aria-hidden="true">
        {artwork.map(({ name, file, width, height, depth, flight }, index) => (
          <div
            key={name}
            className={`pottery-hero-piece pottery-hero-piece--${name}`}
            style={{ '--depth': depth, '--phase': `${-index * .79}s` } as CSSProperties}
          >
            <div className="pottery-hero-flight" data-flight={flight}>
              <div className="pottery-hero-layer" data-depth={depth}>
                <div className="pottery-hero-floater">
                  <Image
                    className="pottery-hero-art"
                    src={`${mediaPath}/${file}.webp`}
                    alt=""
                    width={width}
                    height={height}
                    loading="eager"
                    fetchPriority={name === 'vase' ? 'high' : undefined}
                    draggable={false}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="home-container pottery-hero-copy">
        <span className="home-eyebrow pottery-hero-eyebrow">LÀNG GỐM BÁT TRÀNG</span>
        <h1 className="hero-title pottery-hero-heading" id="home-heading">
          <span>“Chạm vào đất.</span>{' '}<span>Cảm nhận tinh hoa.”</span>
        </h1>
      </div>
    </section>
  );
}
