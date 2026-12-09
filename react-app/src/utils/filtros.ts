import type { Produto } from '../types';

/** "Pão de Queijo" e "pao de queijo" devem casar na busca. */
export const normalizar = (texto: string): string =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export interface Filtros {
  busca: string;
  categoria: string | null; // null = todas
}

/** Função pura (fácil de testar): busca por nome + filtro por categoria (RF-03). */
export function filtrarProdutos(produtos: Produto[], { busca, categoria }: Filtros): Produto[] {
  const termo = normalizar(busca);
  return produtos.filter(
    (p) => (!categoria || p.categoria === categoria) && (!termo || normalizar(p.nome).includes(termo)),
  );
}

/** Categorias na ordem em que aparecem no catálogo, sem repetir. */
export const extrairCategorias = (produtos: Produto[]): string[] => [
  ...new Set(produtos.map((p) => p.categoria)),
];
