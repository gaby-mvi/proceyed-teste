// Ponto de entrada: guarda o ESTADO da página e liga eventos às funções de render e de regras.
import {
  adicionarProduto, calcularTotais, carregarCarrinho, definirQuantidade,
  removerProduto, salvarCarrinho, sincronizarComCardapio,
} from './carrinho.js';
import { carregarProdutos } from './dados.js';
import { el, hidratarIcones, icone } from './dom.js';
import { extrairCategorias, filtrarProdutos } from './filtros.js';
import { formatarMoeda, plural } from './formatadores.js';
import {
  criarChips, criarCorpoDoCarrinho, criarEstado, criarGrade, criarRodapeDoCarrinho, criarSkeleton,
} from './render.js';

// ---------- Estado (a única fonte da verdade da página) ----------
const estado = {
  status: 'loading', // 'loading' | 'error' | 'success'
  erro: '',
  produtos: [],
  busca: '',
  categoria: null, // null = todas
  itens: carregarCarrinho(), // já começa com o que foi salvo da última visita
};

const $ = (id) => document.getElementById(id);
const refs = {
  busca: $('busca'),
  categorias: $('categorias'),
  contagem: $('contagem'),
  resultado: $('resultado'),
  contador: $('contador'),
  abrirCarrinho: $('abrir-carrinho'),
  barra: $('barra'),
  barraResumo: $('barra-resumo'),
  pagina: $('conteudo'),
  dialog: $('carrinho'),
  titulo: $('carrinho-titulo'),
  sub: $('carrinho-sub'),
  corpo: $('carrinho-corpo'),
  rodape: $('carrinho-rodape'),
  avisoPagina: $('aviso-pagina'),
  avisoCarrinho: $('aviso-carrinho'),
};

// ---------- Avisos ----------
let relogioDoAviso;
/** Com o carrinho aberto o aviso aparece DENTRO dele (a página de trás fica coberta). */
function avisar(mensagem, tipo = 'sucesso') {
  const destino = refs.dialog.open ? refs.avisoCarrinho : refs.avisoPagina;
  clearTimeout(relogioDoAviso);
  refs.avisoPagina.replaceChildren();
  refs.avisoCarrinho.replaceChildren();
  destino.append(
    el('div', { classe: `toast toast--${tipo}` }, icone(tipo === 'sucesso' ? 'check' : 'alert'), el('span', { classe: 'toast__text' }, mensagem)),
  );
  relogioDoAviso = setTimeout(() => destino.replaceChildren(), 3500);
}

// ---------- Cardápio ----------
let jaAnimou = false; // a entrada dos cards roda uma vez só
function renderCategorias() {
  refs.categorias.replaceChildren(
    ...(estado.status === 'success' ? criarChips(extrairCategorias(estado.produtos), estado.categoria, escolherCategoria) : []),
  );
}

function renderResultado() {
  const { status, produtos, busca, categoria } = estado;
  let nos = [];
  let contagem = '';

  if (status === 'loading') {
    nos = criarSkeleton();
  } else if (status === 'error') {
    nos = [
      criarEstado({
        tipo: 'erro',
        icone: 'alert',
        titulo: 'Não deu para carregar o cardápio',
        texto: estado.erro,
        acao: el('button', { type: 'button', classe: 'btn btn--primary', onClick: carregarCardapio }, 'Tentar novamente'),
      }),
    ];
  } else if (produtos.length === 0) {
    nos = [criarEstado({ icone: 'utensils-crossed', titulo: 'Cardápio vazio por enquanto', texto: 'Volte em instantes: estamos atualizando os pratos.' })];
  } else {
    const visiveis = filtrarProdutos(produtos, { busca, categoria });
    // Lido por leitores de tela (aria-live) a cada filtro: quantos pratos restaram
    contagem = plural(visiveis.length, 'prato', 'pratos');
    nos =
      visiveis.length === 0
        ? [
            criarEstado({
              icone: 'search-x',
              titulo: 'Nenhum prato encontrado',
              texto: 'Tente outro nome ou limpe os filtros para ver o cardápio completo.',
              acao: el('button', { type: 'button', classe: 'btn btn--outline', onClick: limparFiltros }, 'Limpar filtros'),
            }),
          ]
        : criarGrade(visiveis, adicionar, !jaAnimou);
    jaAnimou = true;
  }

  refs.resultado.setAttribute('aria-busy', String(status === 'loading'));
  refs.resultado.replaceChildren(...nos);
  refs.contagem.textContent = contagem;
}

async function carregarCardapio() {
  estado.status = 'loading';
  renderCategorias();
  renderResultado();
  try {
    estado.produtos = await carregarProdutos();
    estado.status = 'success';
    // O cardápio pode ter mudado desde a última visita: confere o carrinho salvo.
    if (estado.produtos.length > 0) {
      const { itens, mudou } = sincronizarComCardapio(estado.itens, estado.produtos);
      if (mudou) {
        atualizarItens(itens);
        avisar('Atualizamos seu carrinho conforme o cardápio de hoje.', 'info');
      }
    }
  } catch (e) {
    estado.status = 'error';
    estado.erro = e instanceof Error ? e.message : 'Não foi possível carregar o cardápio.';
  }
  renderCategorias();
  renderResultado();
}

function escolherCategoria(categoria) {
  estado.categoria = categoria;
  renderCategorias();
  renderResultado();
}

function limparFiltros() {
  estado.busca = '';
  estado.categoria = null;
  refs.busca.value = '';
  renderCategorias();
  renderResultado();
  refs.busca.focus(); // o botão clicado sumiu: o foco vai para um lugar útil
}

// ---------- Carrinho ----------
/** Toda mudança no carrinho passa por aqui: guarda, salva e redesenha. */
function atualizarItens(itens) {
  estado.itens = itens;
  salvarCarrinho(itens);
  renderCarrinho();
  renderContadores();
}

function adicionar(produto) {
  const resultado = adicionarProduto(estado.itens, produto);
  if (resultado.erro) return avisar(resultado.erro, 'erro');
  atualizarItens(resultado.itens);
  avisar(`${produto.nome} adicionado ao carrinho.`);
}

function definir(item, quantidade) {
  const resultado = definirQuantidade(estado.itens, item.produtoId, quantidade);
  if (resultado.erro) return avisar(resultado.erro, 'erro');
  atualizarItens(resultado.itens);
}

function remover(item) {
  atualizarItens(removerProduto(estado.itens, item.produtoId));
  avisar(`${item.nome} removido do carrinho.`, 'info');
}

function limpar() {
  atualizarItens([]);
  avisar('Carrinho esvaziado.', 'info');
}

/** Reinicia a animação: tira a classe, força o recálculo e coloca de novo. */
function pulsar(...nos) {
  nos.forEach((no) => {
    no.classList.remove('pulso');
    void no.offsetWidth;
    no.classList.add('pulso');
  });
}

function renderContadores() {
  const { totalItens, total } = calcularTotais(estado.itens);
  const mudou = refs.contador.textContent !== String(totalItens);
  refs.contador.textContent = String(totalItens);
  if (mudou && totalItens > 0) pulsar(refs.contador, refs.barraResumo);
  refs.abrirCarrinho.setAttribute('aria-label', `Abrir carrinho com ${plural(totalItens, 'item', 'itens')}`);
  refs.barra.hidden = totalItens === 0;
  refs.pagina.classList.toggle('page--com-barra', totalItens > 0);
  refs.barraResumo.textContent = `${plural(totalItens, 'item', 'itens')} · ${formatarMoeda(total)}`;
}

function renderCarrinho() {
  const totais = calcularTotais(estado.itens);
  // Ao redesenhar, o botão que estava em foco é recriado: guardamos qual era para devolver o foco.
  const focoAnterior = refs.dialog.contains(document.activeElement) ? document.activeElement.dataset.foco : null;

  refs.sub.textContent = estado.itens.length > 0 ? plural(totais.totalItens, 'item', 'itens') : '';
  refs.corpo.replaceChildren(...criarCorpoDoCarrinho(estado.itens, { onDefinir: definir, onRemover: remover, onFechar: fecharCarrinho }));
  refs.rodape.replaceChildren(...criarRodapeDoCarrinho(estado.itens, totais, { onLimpar: limpar }));

  if (focoAnterior) {
    // Se o botão ficou desativado (ex.: chegou ao máximo), o foco vai para o "par" dele no mesmo item.
    const [acao, id] = focoAnterior.split('-');
    const par = { mais: 'menos', menos: 'mais' }[acao];
    const candidatos = [focoAnterior, par && `${par}-${id}`].filter(Boolean);
    const alvo = candidatos.map((c) => refs.dialog.querySelector(`[data-foco="${c}"]:not(:disabled)`)).find(Boolean);
    (alvo ?? refs.titulo).focus();
  }
}

function abrirCarrinho() {
  if (refs.dialog.open) return;
  refs.dialog.showModal();
  document.documentElement.classList.add('sem-rolagem');
}

function fecharCarrinho() {
  refs.dialog.close();
}

// ---------- Eventos ----------
refs.busca.addEventListener('input', () => {
  estado.busca = refs.busca.value;
  renderResultado();
});
refs.abrirCarrinho.addEventListener('click', abrirCarrinho);
$('abrir-carrinho-barra').addEventListener('click', abrirCarrinho);
$('fechar-carrinho').addEventListener('click', fecharCarrinho);
// Clicar no fundo escuro (que conta como clique no próprio <dialog>) fecha
refs.dialog.addEventListener('click', (e) => {
  if (e.target === refs.dialog) fecharCarrinho();
});
// Fecha por qualquer caminho (botão, Esc, fundo): a página volta a rolar e o aviso some
refs.dialog.addEventListener('close', () => {
  document.documentElement.classList.remove('sem-rolagem');
  refs.avisoCarrinho.replaceChildren();
});

// ---------- Início ----------
hidratarIcones();
renderCarrinho();
renderContadores();
carregarCardapio();
