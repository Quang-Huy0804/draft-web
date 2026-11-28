'use client';

import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { formatPrice, products, type Product } from '@/lib/products';

const photos: Partial<Record<number, { src: string; alt: string; style: string }>> = {
  1: { src: '/media/pottery-hero/01-binh-men-lam.webp', alt: 'Bình men lam vẽ hoa sen trên nền men ngà', style: 'lotus' },
  2: { src: '/media/nghe-nhan-ve-tay.jpg', alt: 'Nghệ nhân vẽ cảnh làng trên thân ấm gốm', style: 'tea' },
  3: { src: '/media/nghe-nhan-dia-ca-chep.webp', alt: 'Đĩa men lam vẽ cá chép trên giá gỗ', style: 'carp' },
  4: { src: '/media/nghe-nhan-men-ran.jpg', alt: 'Bàn tay nghệ nhân kiểm tra vân rạn trên thân chóe', style: 'crackle' },
};

const works = products.flatMap(product => {
  const photo = photos[product.id];
  return photo ? [{ product, photo }] : [];
});

function nearestSlide(viewport: HTMLOListElement) {
  const first = viewport.firstElementChild as HTMLElement;
  const index = Array.from(viewport.children).findIndex((slide, i) => {
    const next = viewport.children[i + 1] as HTMLElement | undefined;
    if (!next) return true;
    const midpoint = ((slide as HTMLElement).offsetLeft + next.offsetLeft) / 2;
    return viewport.scrollLeft + first.offsetLeft <= midpoint;
  });
  return Math.max(0, index);
}

type MouseDrag = {
  pointer: number;
  startX: number;
  startScroll: number;
  startSlide: number;
  dragging: boolean;
};

export default function FeaturedWorks({ onQuote }: { onQuote: (product: Product) => void }) {
  const rail = useRef<HTMLOListElement>(null);
  const drag = useRef<MouseDrag | null>(null);
  const suppressClick = useRef(false);
  const [active, setActive] = useState(0);

  function goToSlide(index: number) {
    const viewport = rail.current;
    const slide = viewport?.children[Math.max(0, Math.min(index, works.length - 1))];
    const first = viewport?.firstElementChild;
    if (!viewport || !(slide instanceof HTMLElement) || !(first instanceof HTMLElement)) return;

    viewport.scrollTo({
      left: slide.offsetLeft - first.offsetLeft,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  function turnWithKeyboard(event: KeyboardEvent<HTMLOListElement>) {
    if (event.target !== event.currentTarget) return;
    const current = nearestSlide(event.currentTarget);
    const destination = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: works.length - 1 };
    if (!Object.hasOwn(destination, event.key)) return;
    event.preventDefault();
    goToSlide(destination[event.key as keyof typeof destination]);
  }

  function startDrag(event: PointerEvent<HTMLOListElement>) {
    suppressClick.current = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest('button, a:not(.featured-artwork)')) return;

    const viewport = event.currentTarget;
    drag.current = {
      pointer: event.pointerId,
      startX: event.clientX,
      startScroll: viewport.scrollLeft,
      startSlide: nearestSlide(viewport),
      dragging: false,
    };
  }

  function moveDrag(event: PointerEvent<HTMLOListElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    const distance = event.clientX - gesture.startX;
    const viewport = event.currentTarget;

    if (!gesture.dragging) {
      if (Math.abs(distance) < 8) return;
      gesture.dragging = true;
      suppressClick.current = true;
      viewport.setPointerCapture(event.pointerId);
      viewport.setAttribute('data-dragging', '');
    }

    event.preventDefault();
    viewport.scrollLeft = gesture.startScroll - distance;
  }

  function finishDrag(event: PointerEvent<HTMLOListElement>) {
    const gesture = drag.current;
    if (!gesture || gesture.pointer !== event.pointerId) return;
    drag.current = null;
    if (!gesture.dragging) return;

    const viewport = event.currentTarget;
    const scrolled = viewport.scrollLeft - gesture.startScroll;
    const nearest = nearestSlide(viewport);
    const threshold = Math.min(96, viewport.clientWidth * .16);
    const destination = nearest === gesture.startSlide && Math.abs(scrolled) > threshold
      ? nearest + Math.sign(scrolled)
      : nearest;
    viewport.removeAttribute('data-dragging');
    goToSlide(destination);
  }

  function preventDragClick(event: MouseEvent<HTMLOListElement>) {
    if (!suppressClick.current || event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClick.current = false;
  }

  return (
    <section className="featured-section" id="bo-suu-tap" aria-labelledby="featured-heading">
      <div className="home-container featured-intro">
        <h2 id="featured-heading">Tác phẩm nổi bật</h2>
        <Link className="home-text-link" href="/san-pham/">
          Khám phá tất cả <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>

      <ol
        id="featured-carousel"
        className="featured-carousel"
        ref={rail}
        role="list"
        tabIndex={0}
        aria-label="Tác phẩm nổi bật, vuốt ngang để xem"
        onScroll={event => setActive(nearestSlide(event.currentTarget))}
        onKeyDown={turnWithKeyboard}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onPointerLeave={() => { if (!drag.current?.dragging) drag.current = null; }}
        onClickCapture={preventDragClick}
      >
        {works.map(({ product, photo }) => {
          const detail = `/san-pham/?tac-pham=${product.id}`;
          return (
            <li className={`featured-slide featured-slide--${photo.style}`} key={product.id}>
              <article className="featured-card">
                <div className="featured-copy">
                  <span className="home-eyebrow featured-technique">{product.technique}</span>
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <div className="featured-actions">
                    {product.price === null
                      ? <button type="button" className="home-button outline" onClick={() => onQuote(product)}>Liên hệ báo giá</button>
                      : <strong className="featured-price">{formatPrice(product.price)}</strong>}
                    <Link className="home-button primary" href={detail} aria-label={`Xem chi tiết ${product.name}`}>Xem chi tiết</Link>
                  </div>
                </div>
                <Link className="featured-artwork" href={detail} draggable={false} aria-label={`Xem ${product.name}`}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 760px) 85vw, 60vw"
                    draggable={false}
                  />
                </Link>
              </article>
            </li>
          );
        })}
      </ol>

      <div className="featured-controls">
        <button type="button" className="featured-arrow" onClick={() => goToSlide(active - 1)} disabled={active === 0} aria-label="Tác phẩm trước" aria-controls="featured-carousel">
          <ArrowLeft size={19} aria-hidden="true" />
        </button>
        <div className="featured-pagination">
          {works.map(({ product }, index) => (
            <button
              type="button"
              key={product.id}
              aria-label={`Đến tác phẩm ${index + 1}: ${product.name}`}
              aria-current={index === active ? 'true' : undefined}
              aria-controls="featured-carousel"
              onClick={() => goToSlide(index)}
            />
          ))}
        </div>
        <button type="button" className="featured-arrow" onClick={() => goToSlide(active + 1)} disabled={active === works.length - 1} aria-label="Tác phẩm tiếp theo" aria-controls="featured-carousel">
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
