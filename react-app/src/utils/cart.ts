import type { ItemCarrinho, Produto } from '../types';
import { arredondar } from './formatters';

export const LIMITE_POR_ITEM = 99;
export const CHAVE_STORAGE = 'rdv:carrinho';

/** RN-001: quantidade válida = número inteiro maior que zero. */
export const ehQuantidadeValida = (n: unknown): n is number =>
  typeof n === 'number' && Number.isInteger(n) && n > 0;

/** Só está à venda quem está marcado como disponível E tem saldo (RN-002). */
export const estaDisponivel = (p: Pick<Produto, 'disponivel' | 'estoque'>): boolean =>
  p.disponivel && p.estoque > 0;

export const criarChave = (produtoId: number, observacao: string): string =>
  `${produtoId}::${observacao.trim().toLowerCase()}`;

/** RN-003: subtotal = quantidade × preço unitário. */
export const subtotalDoItem = (item: Pick<ItemCarrinho, 'precoUnitario' | 'quantidade'>): number =>
  arredondar(item.precoUnitario * item.quantidade);

/** RN-003: total = soma dos subtotais. */
export function calcularTotais(itens: ItemCarrinho[]) {
  return {
    totalItens: itens.reduce((soma, i) => soma + i.quantidade, 0),
    total: arredondar(itens.reduce((soma, i) => soma + subtotalDoItem(i), 0)),
  };
}

/** Quanto do mesmo produto já está no carrinho (somando linhas com observações diferentes). */
export const quantidadeDoProduto = (itens: ItemCarrinho[], produtoId: number, ignorarChave?: string): number =>
  itens
    .filter((i) => i.produtoId === produtoId && i.chave !== ignorarChave)
    .reduce((soma, i) => soma + i.quantidade, 0);

/** Quantas unidades ainda cabem: estoque (limitado a 99) menos o que já está no carrinho. */
export const unidadesRestantes = (
  itens: ItemCarrinho[],
  produto: Pick<Produto, 'id' | 'estoque'>,
  ignorarChave?: string,
): number =>
  Math.max(0, Math.min(produto.estoque, LIMITE_POR_ITEM) - quantidadeDoProduto(itens, produto.id, ignorarChave));

// ---------- Reducer (função pura: dado o estado e uma ação, devolve o novo estado) ----------
export type AcaoCarrinho =
  | { tipo: 'adicionar'; item: ItemCarrinho }
  | { tipo: 'definir'; chave: string; quantidade: number }
  | { tipo: 'remover'; chave: string }
  | { tipo: 'sincronizar'; produto: Pick<Produto, 'id' | 'nome' | 'preco' | 'imagem' | 'estoque'> }
  | { tipo: 'limpar' };

export function carrinhoReducer(itens: ItemCarrinho[], acao: AcaoCarrinho): ItemCarrinho[] {
  switch (acao.tipo) {
    case 'adicionar': {
      const { item } = acao;
      if (!ehQuantidadeValida(item.quantidade)) return itens;
      // Mesmo que a tela falhe em validar, o reducer nunca passa do estoque.
      const cabe = Math.min(item.quantidade, unidadesRestantes(itens, { id: item.produtoId, estoque: item.estoque }));
      if (cabe <= 0) return itens;
      if (itens.some((i) => i.chave === item.chave)) {
        return itens.map((i) => (i.chave === item.chave ? { ...i, quantidade: i.quantidade + cabe } : i));
      }
      return [...itens, { ...item, quantidade: cabe }];
    }
    case 'definir': {
      const atual = itens.find((i) => i.chave === acao.chave);
      if (!atual || !ehQuantidadeValida(acao.quantidade)) return itens;
      const nova = Math.min(acao.quantidade, unidadesRestantes(itens, { id: atual.produtoId, estoque: atual.estoque }, atual.chave));
      if (nova <= 0) return itens;
      return itens.map((i) => (i.chave === acao.chave ? { ...i, quantidade: nova } : i));
    }
    case 'sincronizar': {
      // Usado na revisão quando o catálogo mudou: atualiza a "foto" do produto (preço, estoque...) e
      // corta o excesso. O saldo é repartido entre as linhas na ordem; linha que ficar com 0 sai.
      const { produto } = acao;
      let saldo = Math.max(0, Math.min(produto.estoque, LIMITE_POR_ITEM));
      return itens.flatMap((i) => {
        if (i.produtoId !== produto.id) return [i];
        const quantidade = Math.min(i.quantidade, saldo);
        saldo -= quantidade;
        if (quantidade === 0) return [];
        const { nome, preco: precoUnitario, imagem, estoque } = produto;
        return [{ ...i, nome, precoUnitario, imagem, estoque, quantidade }];
      });
    }
    case 'remover':
      return itens.filter((i) => i.chave !== acao.chave);
    case 'limpar':
      return [];
  }
}

// ---------- Persistência (localStorage pode estar vazio, corrompido ou bloqueado) ----------
function ehItemCarrinho(x: unknown): x is ItemCarrinho {
  const i = x as ItemCarrinho;
  return (
    !!i &&
    typeof i.chave === 'string' &&
    typeof i.produtoId === 'number' &&
    typeof i.nome === 'string' &&
    typeof i.precoUnitario === 'number' &&
    typeof i.imagem === 'string' &&
    typeof i.estoque === 'number' &&
    typeof i.observacao === 'string' &&
    ehQuantidadeValida(i.quantidade)
  );
}

export function carregarCarrinho(): ItemCarrinho[] {
  try {
    const bruto = localStorage.getItem(CHAVE_STORAGE);
    const dados: unknown = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(dados) ? dados.filter(ehItemCarrinho) : [];
  } catch {
    return [];
  }
}

export function salvarCarrinho(itens: ItemCarrinho[]): void {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(itens));
  } catch {
    /* sem espaço ou bloqueado: o carrinho segue funcionando só em memória */
  }
}
