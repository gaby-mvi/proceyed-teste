import type { Produto } from '../types';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  produtos: Produto[];
  onAdicionar: (produto: Produto) => void;
}

export function ProductGrid({ produtos, onAdicionar }: ProductGridProps) {
  return (
    <ul className="grid">
      {produtos.map((p) => (
        <li key={p.id}>
          <ProductCard produto={p} onAdicionar={onAdicionar} />
        </li>
      ))}
    </ul>
  );
}
