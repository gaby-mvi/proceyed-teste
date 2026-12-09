import type { Cliente, ItemPedido, Pedido, Produto } from '../types';

// Dados de fora (API ou localStorage) são conferidos antes de chegar à tela (RNF-06).

type Objeto = Record<string, unknown>;

const ehObjeto = (v: unknown): v is Objeto => typeof v === 'object' && v !== null;
const textos = (o: Objeto, campos: string[]) => campos.every((c) => typeof o[c] === 'string');
const naoNegativo = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;

export function ehProduto(p: unknown): p is Produto {
  return (
    ehObjeto(p) &&
    typeof p.id === 'number' &&
    textos(p, ['nome', 'descricao', 'categoria', 'imagem']) &&
    naoNegativo(p.preco) &&
    naoNegativo(p.estoque) &&
    Number.isInteger(p.estoque) &&
    typeof p.disponivel === 'boolean'
  );
}

const ehEndereco = (e: unknown) => ehObjeto(e) && textos(e, ['logradouro', 'numero', 'bairro', 'cidade']);

export function ehCliente(c: unknown): c is Cliente {
  return ehObjeto(c) && typeof c.id === 'number' && textos(c, ['nome', 'telefone', 'email']) && ehEndereco(c.endereco);
}

const ehItemPedido = (i: unknown): i is ItemPedido =>
  ehObjeto(i) &&
  typeof i.produtoId === 'number' &&
  typeof i.nome === 'string' &&
  naoNegativo(i.precoUnitario) &&
  naoNegativo(i.quantidade) &&
  naoNegativo(i.subtotal);

/** Status desconhecido é aceito: a tela mostra um selo genérico em vez de recusar o pedido. */
export function ehPedido(p: unknown): p is Pedido {
  return (
    ehObjeto(p) &&
    typeof p.id === 'number' &&
    typeof p.clienteId === 'number' &&
    textos(p, ['numero', 'clienteNome', 'data', 'status']) &&
    ehEndereco(p.endereco) &&
    Array.isArray(p.itens) &&
    p.itens.every(ehItemPedido) &&
    naoNegativo(p.total)
  );
}
