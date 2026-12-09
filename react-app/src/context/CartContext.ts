import { createContext } from 'react';
import type { ItemCarrinho, Produto } from '../types';

export type Resultado = { ok: true } | { ok: false; motivo: string };

export interface CartContextValue {
  itens: ItemCarrinho[];
  totalItens: number;
  total: number;
  adicionar: (produto: Produto, quantidade: number, observacao?: string) => Resultado;
  definirQuantidade: (chave: string, quantidade: number) => Resultado;
  remover: (chave: string) => void;
  /** Alinha as linhas de um produto ao catálogo atual (preço, estoque e quantidade máxima). */
  sincronizarProduto: (produto: Produto) => void;
  limpar: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);
