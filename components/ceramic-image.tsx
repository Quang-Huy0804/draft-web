import type { Product } from '@/lib/products';

type Props = {
  product: Product;
  className?: string;
  priority?: boolean;
};

export default function CeramicImage({ product, className = '', priority = false }: Props) {
  return (
    <div className={`ceramic-image ${className}`}>
      <img
        src={product.image}
        alt={`${product.name} — ${product.maker}`}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        style={product.imagePosition ? { objectPosition: product.imagePosition } : undefined}
      />
    </div>
  );
}
