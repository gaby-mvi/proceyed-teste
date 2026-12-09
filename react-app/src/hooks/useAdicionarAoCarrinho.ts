import { useCallback } from 'react';
import type { Produto } from '../types';
import { useCart } from './useCart';
import { useToast } from './useToast';

/** Adiciona ao carrinho e já avisa o resultado num toast. Usado pelo card e pelo detalhe. */
export function useAdicionarAoCarrinho() {
  const { adicionar } = useCart();
  const { mostrar } = useToast();

  return useCallback(
    (produto: Produto, quantidade = 1, observacao = ''): boolean => {
      const r = adicionar(produto, quantidade, observacao);
      if (r.ok) {
        mostrar(`${quantidade > 1 ? `${quantidade}× ` : ''}${produto.nome} adicionado ao carrinho.`, 'sucesso');
        return true;
      }
      mostrar(r.motivo, 'erro');
      return false;
    },
    [adicionar, mostrar],
  );
}
