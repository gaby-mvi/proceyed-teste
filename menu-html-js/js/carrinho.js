// Regras do carrinho. Funções PURAS: recebem a lista e devolvem uma lista nova,
// sem tocar na tela. Por isso são fáceis de testar e de explicar.
import { arredondar } from './formatadores.js';

export const LIMITE_POR_ITEM = 99;
const CHAVE_STORAGE = 'rdv:html:carrinho'; // outra chave: não mistura com o carrinho do app React

/** RN-001: quantidade válida = número inteiro maior que zero. */
export const ehQuantidadeValida = (n) => Number.isInteger(n) && n > 0;

/** RN-002: só vende quem está marcado como disponível E tem saldo. */
export const estaDisponivel = (p) => p.disponivel && p.estoque > 0;

export const maximoDe = (estoque) => Math.min(estoque, LIMITE_POR_ITEM);

/** RN-003: subtotal = quantidade × preço; total = soma dos subtotais. */
export const subtotalDoItem = (item) => arredondar(item.preco * item.quantidade);

export function calcularTotais(itens) {
  return {
    totalItens: itens.reduce((soma, i) => soma + i.quantidade, 0),
    total: arredondar(itens.reduce((soma, i) => soma + subtotalDoItem(i), 0)),
  };
}

function motivoDeEstoque(nome, restante) {
  if (restante <= 0) return `Você já tem todas as unidades disponíveis de "${nome}" no carrinho.`;
  return `Só temos mais ${restante} ${restante === 1 ? 'unidade' : 'unidades'} de "${nome}" disponível.`;
}

/** Devolve { itens } com a lista nova, ou { itens, erro } (lista igual + motivo) se não puder. */
export function adicionarProduto(itens, produto, quantidade = 1) {
  if (!estaDisponivel(produto)) return { itens, erro: `"${produto.nome}" está indisponível no momento.` };
  if (!ehQuantidadeValida(quantidade)) return { itens, erro: 'Escolha uma quantidade inteira maior que zero.' };

  const atual = itens.find((i) => i.produtoId === produto.id);
  const restante = maximoDe(produto.estoque) - (atual?.quantidade ?? 0);
  if (quantidade > restante) return { itens, erro: motivoDeEstoque(produto.nome, restante) };

  if (atual) {
    return { itens: itens.map((i) => (i === atual ? { ...i, quantidade: i.quantidade + quantidade } : i)) };
  }
  const novo = {
    produtoId: produto.id,
    nome: produto.nome,
    preco: produto.preco,
    imagem: produto.imagem,
    estoque: produto.estoque,
    quantidade,
  };
  return { itens: [...itens, novo] };
}

export function definirQuantidade(itens, produtoId, quantidade) {
  const item = itens.find((i) => i.produtoId === produtoId);
  if (!item) return { itens, erro: 'Esse item não está mais no carrinho.' };
  if (!ehQuantidadeValida(quantidade)) return { itens, erro: 'Escolha uma quantidade inteira maior que zero.' };
  if (quantidade > maximoDe(item.estoque)) return { itens, erro: motivoDeEstoque(item.nome, maximoDe(item.estoque) - item.quantidade) };
  return { itens: itens.map((i) => (i === item ? { ...i, quantidade } : i)) };
}

export const removerProduto = (itens, produtoId) => itens.filter((i) => i.produtoId !== produtoId);

/**
 * O cardápio pode ter mudado desde que o carrinho foi salvo: atualiza nome, preço e estoque,
 * tira o que sumiu ou acabou e ajusta quantidades que passaram do estoque.
 */
export function sincronizarComCardapio(itens, produtos) {
  let mudou = false;
  const resultado = [];
  for (const item of itens) {
    const produto = produtos.find((p) => p.id === item.produtoId);
    if (!produto || !estaDisponivel(produto)) {
      mudou = true;
      continue;
    }
    const quantidade = Math.min(item.quantidade, maximoDe(produto.estoque));
    const atualizado = { produtoId: produto.id, nome: produto.nome, preco: produto.preco, imagem: produto.imagem, estoque: produto.estoque, quantidade };
    if (JSON.stringify(atualizado) !== JSON.stringify(item)) mudou = true;
    resultado.push(atualizado);
  }
  return { itens: resultado, mudou };
}

// ---------- LocalStorage (diferencial) ----------
const ehItemSalvo = (i) =>
  typeof i === 'object' && i !== null &&
  Number.isInteger(i.produtoId) && typeof i.nome === 'string' && typeof i.imagem === 'string' &&
  typeof i.preco === 'number' && Number.isFinite(i.preco) && i.preco >= 0 &&
  Number.isInteger(i.estoque) && i.estoque > 0 &&
  ehQuantidadeValida(i.quantidade) && i.quantidade <= maximoDe(i.estoque);

/** Vazio, corrompido ou bloqueado = carrinho vazio (nunca quebra a página). */
export function carregarCarrinho() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_STORAGE) ?? '[]');
    return Array.isArray(dados) ? dados.filter(ehItemSalvo) : [];
  } catch {
    return [];
  }
}

export function salvarCarrinho(itens) {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(itens));
  } catch {
    /* storage cheio ou bloqueado: o carrinho continua só em memória */
  }
}
