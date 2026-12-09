import { useCallback, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import {
  calcularTotais,
  carregarCarrinho,
  carrinhoReducer,
  criarChave,
  ehQuantidadeValida,
  estaDisponivel,
  salvarCarrinho,
  unidadesRestantes,
} from '../utils/cart';
import type { Produto } from '../types';
import { CartContext, type CartContextValue, type Resultado } from './CartContext';

const motivoDeEstoque = (nome: string, restante: number): string =>
  restante <= 0
    ? `Você já tem todas as unidades disponíveis de "${nome}" no carrinho.`
    : `Só temos mais ${restante} ${restante === 1 ? 'unidade' : 'unidades'} de "${nome}" disponível.`;

export function CartProvider({ children }: { children: ReactNode }) {
  const [itens, dispatch] = useReducer(carrinhoReducer, undefined, carregarCarrinho);

  // Toda mudança no carrinho é salva: ao recarregar a página, ele continua lá.
  useEffect(() => salvarCarrinho(itens), [itens]);

  const adicionar = useCallback<CartContextValue['adicionar']>(
    (produto, quantidade, observacao = ''): Resultado => {
      if (!estaDisponivel(produto)) return { ok: false, motivo: `"${produto.nome}" está indisponível no momento.` };
      if (!ehQuantidadeValida(quantidade)) return { ok: false, motivo: 'Escolha uma quantidade inteira maior que zero.' };
      const restante = unidadesRestantes(itens, produto);
      if (quantidade > restante) return { ok: false, motivo: motivoDeEstoque(produto.nome, restante) };
      const obs = observacao.trim();
      dispatch({
        tipo: 'adicionar',
        item: {
          chave: criarChave(produto.id, obs),
          produtoId: produto.id,
          nome: produto.nome,
          precoUnitario: produto.preco,
          imagem: produto.imagem,
          estoque: produto.estoque,
          quantidade,
          observacao: obs,
        },
      });
      return { ok: true };
    },
    [itens],
  );

  const definirQuantidade = useCallback<CartContextValue['definirQuantidade']>(
    (chave, quantidade): Resultado => {
      const item = itens.find((i) => i.chave === chave);
      if (!item) return { ok: false, motivo: 'Esse item não está mais no carrinho.' };
      if (!ehQuantidadeValida(quantidade)) return { ok: false, motivo: 'Escolha uma quantidade inteira maior que zero.' };
      const restante = unidadesRestantes(itens, { id: item.produtoId, estoque: item.estoque }, chave);
      if (quantidade > restante) return { ok: false, motivo: motivoDeEstoque(item.nome, restante) };
      dispatch({ tipo: 'definir', chave, quantidade });
      return { ok: true };
    },
    [itens],
  );

  const remover = useCallback((chave: string) => dispatch({ tipo: 'remover', chave }), []);
  const sincronizarProduto = useCallback((produto: Produto) => dispatch({ tipo: 'sincronizar', produto }), []);
  const limpar = useCallback(() => dispatch({ tipo: 'limpar' }), []);

  const valor = useMemo<CartContextValue>(
    () => ({ itens, ...calcularTotais(itens), adicionar, definirQuantidade, remover, sincronizarProduto, limpar }),
    [itens, adicionar, definirQuantidade, remover, sincronizarProduto, limpar],
  );

  return <CartContext.Provider value={valor}>{children}</CartContext.Provider>;
}
