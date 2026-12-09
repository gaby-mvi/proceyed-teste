// Único lugar que busca dados (como a camada de serviços do app React).
const URL_PRODUTOS = 'data/produtos.json';
const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const ehTexto = (v) => typeof v === 'string';
const ehNaoNegativo = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;

/** Não confiamos cegamente no arquivo: item fora do formato vira erro amigável. */
export const ehProduto = (p) =>
  typeof p === 'object' && p !== null &&
  Number.isInteger(p.id) &&
  ['nome', 'descricao', 'categoria', 'imagem'].every((campo) => ehTexto(p[campo])) &&
  ehNaoNegativo(p.preco) &&
  Number.isInteger(p.estoque) && p.estoque >= 0 &&
  typeof p.disponivel === 'boolean';

/**
 * Para demonstrar os estados sem mexer no código:
 *   ?falha  -> aponta para um arquivo que não existe (erro com "Tentar novamente")
 *   ?vazio  -> cardápio sem nenhum prato
 */
export async function carregarProdutos() {
  const parametros = new URLSearchParams(location.search);
  await esperar(500); // simula a rede, para o "carregando" aparecer

  if (parametros.has('vazio')) return [];

  let resposta;
  try {
    resposta = await fetch(parametros.has('falha') ? 'data/nao-existe.json' : URL_PRODUTOS);
  } catch {
    throw new Error('Sem conexão. Verifique sua internet e tente novamente.');
  }
  if (!resposta.ok) throw new Error(`Não foi possível carregar o cardápio (erro ${resposta.status}).`);

  let dados;
  try {
    dados = await resposta.json();
  } catch {
    throw new Error('Os dados do cardápio vieram em formato inesperado.');
  }
  if (!Array.isArray(dados) || !dados.every(ehProduto)) {
    throw new Error('Recebemos dados do cardápio em formato inválido.');
  }
  return dados;
}
