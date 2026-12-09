import type { ItemCarrinho, Produto } from '../types';
import { LIMITE_POR_ITEM } from './cart';
import { formatarMoeda } from './formatters';

export interface ProblemaItem {
  produtoId: number;
  chave: string; // linha do carrinho onde o aviso aparece
  nome: string;
  tipo: 'indisponivel' | 'estoque' | 'preco';
  mensagem: string;
  saldo: number; // 0 = só dá para remover
  produto?: Produto; // catálogo atual, usado para ajustar
}

/**
 * RN-002: compara o carrinho com o catálogo atual. Função pura (fácil de testar).
 * Um problema por PRODUTO, porque o estoque vale para a soma das linhas dele.
 * É só uma antecipação: quem decide de verdade é a API (pedidosService.criar).
 */
export function conferirCarrinho(itens: ItemCarrinho[], catalogo: Produto[]): ProblemaItem[] {
  const ids = [...new Set(itens.map((i) => i.produtoId))];

  return ids.flatMap((produtoId): ProblemaItem[] => {
    const linhas = itens.filter((i) => i.produtoId === produtoId);
    const { chave, nome } = linhas[0];
    const produto = catalogo.find((p) => p.id === produtoId);
    const base = { produtoId, chave, nome, produto };

    if (!produto || !produto.disponivel || produto.estoque <= 0) {
      const motivo = !produto ? 'saiu do cardápio' : 'está indisponível ou sem estoque';
      return [{ ...base, tipo: 'indisponivel', saldo: 0, mensagem: `${nome} ${motivo}. Remova para continuar.` }];
    }

    const pedidas = linhas.reduce((soma, i) => soma + i.quantidade, 0);
    const saldo = Math.min(produto.estoque, LIMITE_POR_ITEM);
    const precoAntigo = linhas.find((i) => i.precoUnitario !== produto.preco)?.precoUnitario;
    const mensagens: string[] = [];

    if (pedidas > saldo) {
      mensagens.push(`${nome}: temos só ${saldo} ${saldo === 1 ? 'unidade' : 'unidades'} e seu pedido tem ${pedidas}${linhas.length > 1 ? ' (somando todas as observações)' : ''}.`);
    }
    if (precoAntigo !== undefined) {
      mensagens.push(`O preço de ${nome} mudou de ${formatarMoeda(precoAntigo)} para ${formatarMoeda(produto.preco)}.`);
    }
    if (mensagens.length === 0) return [];

    return [{ ...base, tipo: pedidas > saldo ? 'estoque' : 'preco', saldo, mensagem: mensagens.join(' ') }];
  });
}
