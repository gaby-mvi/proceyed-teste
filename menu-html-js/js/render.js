// Funções que CONSTROEM pedaços da tela (só desenham; não guardam estado nem decidem regras).
import { estaDisponivel, maximoDe, subtotalDoItem } from './carrinho.js';
import { el, icone } from './dom.js';
import { formatarMoeda, plural } from './formatadores.js';

/** Foto do prato. Se o arquivo não carregar, entra um bloco neutro em vez de ícone quebrado. */
function criarImagem(src, nome) {
  const img = el('img', { src, alt: `Foto de ${nome}`, width: 640, height: 478, loading: 'lazy', decoding: 'async' });
  img.addEventListener('error', () => {
    img.replaceWith(
      el('div', { classe: 'img-placeholder', role: 'img', 'aria-label': `Foto de ${nome} indisponível` }, icone('utensils')),
    );
  });
  return img;
}

/** Bloco para erro, vazio e sem resultados. Erro é anunciado na hora (alert). */
export function criarEstado({ icone: nomeIcone, titulo, texto, tipo = 'info', acao }) {
  return el(
    'div',
    { classe: `state state--${tipo}`, role: tipo === 'erro' ? 'alert' : 'status' },
    icone(nomeIcone, 'state__icon'),
    el('h2', { classe: 'state__title' }, titulo),
    el('p', { classe: 'state__text' }, texto),
    acao,
  );
}

/** Esqueleto: mesma forma do card, para a página não "pular" quando os dados chegam. */
export function criarSkeleton(quantidade = 6) {
  const cards = Array.from({ length: quantidade }, () =>
    el(
      'li',
      { classe: 'card skeleton' },
      el('div', { classe: 'card__media skeleton__block' }),
      el('div', { classe: 'card__body' }, el('div', { classe: 'skeleton__line skeleton__line--short' }), el('div', { classe: 'skeleton__line' }), el('div', { classe: 'skeleton__line' })),
    ),
  );
  return [
    el('p', { classe: 'sr-only', role: 'status' }, 'Carregando cardápio…'),
    el('ul', { classe: 'grid', 'aria-hidden': 'true' }, cards),
  ];
}

function criarCard(produto, onAdicionar) {
  const ok = estaDisponivel(produto);
  return el(
    'li',
    { classe: `card ${ok ? '' : 'card--unavailable'}` },
    el(
      'div',
      { classe: 'card__media' },
      criarImagem(produto.imagem, produto.nome),
      !ok && el('span', { classe: 'badge' }, icone('ban'), 'Indisponível'),
    ),
    el(
      'div',
      { classe: 'card__body' },
      el('p', { classe: 'card__category' }, produto.categoria),
      el('h3', { classe: 'card__title' }, produto.nome),
      el('p', { classe: 'card__desc' }, produto.descricao),
      el(
        'div',
        { classe: 'card__footer' },
        el('p', { classe: 'price tabular' }, formatarMoeda(produto.preco)),
        el(
          'button',
          {
            type: 'button',
            classe: 'btn btn--accent',
            disabled: !ok,
            'aria-label': ok ? `Adicionar ${produto.nome} ao carrinho` : null,
            onClick: () => onAdicionar(produto),
          },
          ok && icone('plus'),
          ok ? 'Adicionar' : 'Indisponível',
        ),
      ),
    ),
  );
}

export function criarGrade(produtos, onAdicionar, animar = false) {
  return [
    el('h2', { classe: 'sr-only' }, 'Pratos do cardápio'),
    el('ul', { classe: animar ? 'grid grid--entrada' : 'grid' }, produtos.map((p) => criarCard(p, onAdicionar))),
  ];
}

export function criarChips(categorias, selecionada, onSelecionar) {
  const opcoes = [{ rotulo: 'Todos', valor: null }, ...categorias.map((c) => ({ rotulo: c, valor: c }))];
  return opcoes.map(({ rotulo, valor }) => {
    const ativo = selecionada === valor;
    return el(
      'button',
      { type: 'button', classe: `chip ${ativo ? 'chip--active' : ''}`, 'aria-pressed': ativo, onClick: () => onSelecionar(valor) },
      // O check mostra o estado sem depender só de cor (acessibilidade)
      ativo && icone('check', 'chip__check'),
      rotulo,
    );
  });
}

// ---------- Carrinho ----------
function criarLinhaDoCarrinho(item, { onDefinir, onRemover }) {
  const maximo = maximoDe(item.estoque);
  return el(
    'li',
    { classe: 'cart-item' },
    el(
      'div',
      { classe: 'cart-item__top' },
      el('div', { classe: 'cart-item__img' }, criarImagem(item.imagem, item.nome)),
      el(
        'div',
        { classe: 'cart-item__info' },
        el(
          'div',
          { classe: 'cart-item__row' },
          el('h3', { classe: 'cart-item__name' }, item.nome),
          el(
            'button',
            { type: 'button', classe: 'icon-btn', 'data-foco': `remover-${item.produtoId}`, 'aria-label': `Remover ${item.nome} do carrinho`, onClick: () => onRemover(item) },
            icone('trash'),
          ),
        ),
        el('p', { classe: 'cart-item__meta tabular' }, `${formatarMoeda(item.preco)} cada`),
      ),
    ),
    el(
      'div',
      { classe: 'cart-item__bottom' },
      el(
        'div',
        { classe: 'stepper', role: 'group', 'aria-label': `Quantidade de ${item.nome}` },
        el('button', { type: 'button', 'data-foco': `menos-${item.produtoId}`, disabled: item.quantidade <= 1, 'aria-label': `Diminuir quantidade de ${item.nome}`, onClick: () => onDefinir(item, item.quantidade - 1) }, icone('minus')),
        el('span', { classe: 'stepper__value tabular', 'aria-live': 'polite' }, String(item.quantidade)),
        el('button', { type: 'button', 'data-foco': `mais-${item.produtoId}`, disabled: item.quantidade >= maximo, 'aria-label': `Aumentar quantidade de ${item.nome}`, onClick: () => onDefinir(item, item.quantidade + 1) }, icone('plus')),
      ),
      el('strong', { classe: 'tabular' }, formatarMoeda(subtotalDoItem(item))),
    ),
    item.quantidade >= maximo && el('p', { classe: 'cart-item__max' }, 'Quantidade máxima disponível.'),
  );
}

export function criarCorpoDoCarrinho(itens, acoes) {
  if (itens.length === 0) {
    return [
      criarEstado({
        icone: 'bag',
        titulo: 'Seu carrinho está vazio',
        texto: 'Escolha um prato no cardápio para começar.',
        acao: el('button', { type: 'button', classe: 'btn btn--primary', onClick: acoes.onFechar }, 'Ver cardápio'),
      }),
    ];
  }
  return [el('ul', { classe: 'cart__list' }, itens.map((i) => criarLinhaDoCarrinho(i, acoes)))];
}

export function criarRodapeDoCarrinho(itens, { total, totalItens }, { onLimpar }) {
  if (itens.length === 0) return [];
  return [
    el('p', { classe: 'cart__total' }, el('span', {}, `Total (${plural(totalItens, 'item', 'itens')})`), el('strong', { classe: 'tabular' }, formatarMoeda(total))),
    el('p', { classe: 'cart__nota' }, 'Página de demonstração: o pedido não é enviado.'),
    el('button', { type: 'button', classe: 'btn btn--outline cart__limpar', onClick: onLimpar }, icone('trash'), 'Limpar carrinho'),
  ];
}
