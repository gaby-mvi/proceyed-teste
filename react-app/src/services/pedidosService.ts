import type { ItemPedido, NovoPedido, Pedido } from '../types';
import { arredondar } from '../utils/formatters';
import { clientesService } from './clientesService';
import { API_MODE } from './config';
import { ApiError, http } from './http';
import { KEY_PEDIDOS, esperar, gravar, idCanceladoNoMock, ler, proximoId, simularFalhaSeAtiva } from './mock/db';
import { produtosService } from './produtosService';
import { ehPedido } from './validadores';

const respostaInvalida = () => new ApiError('Recebemos dados do pedido em formato inválido.');
const maisRecentePrimeiro = (a: Pedido, b: Pedido) => b.data.localeCompare(a.data);
const lerPedidos = () => ler(KEY_PEDIDOS, ehPedido);

/** Aplica o cancelamento de demonstração só na leitura (nada é regravado). */
const comStatusDoMock = (p: Pedido): Pedido =>
  p.id === idCanceladoNoMock() ? { ...p, status: 'CANCELADO' } : p;

export const pedidosService = {
  async listarPorCliente(clienteId: number): Promise<Pedido[]> {
    if (API_MODE === 'real') {
      const todos = await http.get<unknown>('/api/pedidos');
      if (!Array.isArray(todos) || !todos.every(ehPedido)) throw respostaInvalida();
      return todos.filter((p) => p.clienteId === clienteId).sort(maisRecentePrimeiro);
    }
    await esperar(400);
    simularFalhaSeAtiva();
    return lerPedidos()
      .filter((p) => p.clienteId === clienteId)
      .map(comStatusDoMock)
      .sort(maisRecentePrimeiro);
  },

  async buscarPorId(id: number): Promise<Pedido> {
    if (API_MODE === 'real') {
      const resposta = await http.get<unknown>(`/api/pedidos/${id}`);
      if (!ehPedido(resposta)) throw respostaInvalida();
      return resposta;
    }
    await esperar(300);
    simularFalhaSeAtiva();
    const p = lerPedidos().find((x) => x.id === id);
    if (!p) throw new ApiError('Pedido não encontrado.', 404);
    return comStatusDoMock(p);
  },

  /**
   * No mock fazemos o papel da API: revalidamos tudo e recalculamos o preço
   * a partir do catálogo (o front-end não é fonte da verdade — RN-002/RN-003).
   */
  async criar(novo: NovoPedido): Promise<Pedido> {
    if (API_MODE === 'real') {
      const resposta = await http.post<Pedido | null>('/api/pedidos', novo);
      // Aqui só exigimos o id: o pedido já foi criado, e recusar por outro campo faria a pessoa pedir em dobro.
      if (typeof resposta?.id !== 'number') throw respostaInvalida();
      return resposta;
    }
    await esperar(900);
    simularFalhaSeAtiva();

    if (novo.itens.length === 0) throw new ApiError('O carrinho está vazio.', 422);
    const catalogo = await produtosService.listar();
    const cliente = await clientesService.buscarPorId(novo.clienteId);

    // O mesmo produto pode vir em várias linhas (observações diferentes): o estoque vale para a SOMA.
    const pedidasPorProduto = new Map<number, number>();

    const itens: ItemPedido[] = novo.itens.map(({ produtoId, quantidade, observacao }) => {
      if (!Number.isInteger(quantidade) || quantidade <= 0) {
        throw new ApiError('Quantidade inválida: use um número inteiro maior que zero.', 422);
      }
      const produto = catalogo.find((p) => p.id === produtoId);
      if (!produto) throw new ApiError('Um dos itens não existe mais no cardápio.', 422);
      const somadas = (pedidasPorProduto.get(produtoId) ?? 0) + quantidade;
      pedidasPorProduto.set(produtoId, somadas);
      if (!produto.disponivel || produto.estoque < somadas) {
        throw new ApiError(`"${produto.nome}" está indisponível ou sem estoque suficiente.`, 422);
      }
      return {
        produtoId,
        nome: produto.nome,
        precoUnitario: produto.preco, // preço da época da compra (RN-007)
        quantidade,
        subtotal: arredondar(produto.preco * quantidade),
        ...(observacao ? { observacao } : {}),
      };
    });

    const todos = lerPedidos();
    const id = proximoId(todos);
    const pedido: Pedido = {
      id,
      numero: String(id).padStart(5, '0'),
      clienteId: cliente.id,
      clienteNome: cliente.nome,
      clienteTelefone: cliente.telefone, // foto do momento da compra (RN-007)
      endereco: cliente.endereco,
      data: new Date().toISOString(),
      status: 'RECEBIDO',
      itens,
      total: arredondar(itens.reduce((soma, i) => soma + i.subtotal, 0)),
    };
    gravar(KEY_PEDIDOS, [...todos, pedido]);
    return pedido;
  },
};
