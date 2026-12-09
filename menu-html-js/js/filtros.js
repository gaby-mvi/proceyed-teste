import { normalizar } from './formatadores.js';

/** Função pura (não mexe na tela): busca por nome + filtro por categoria. */
export function filtrarProdutos(produtos, { busca, categoria }) {
  const termo = normalizar(busca);
  return produtos.filter(
    (p) => (!categoria || p.categoria === categoria) && (!termo || normalizar(p.nome).includes(termo)),
  );
}

/** Categorias na ordem em que aparecem no cardápio, sem repetir. */
export const extrairCategorias = (produtos) => [...new Set(produtos.map((p) => p.categoria))];
