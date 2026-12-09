import type { Cliente, NovoCliente } from '../types';
import { API_MODE } from './config';
import { ApiError, http } from './http';
import { KEY_CLIENTES, esperar, gravar, ler, proximoId, simularFalhaSeAtiva } from './mock/db';
import { ehCliente } from './validadores';

/** Resposta da API sem os campos esperados vira erro amigável em vez de quebrar a tela (RNF-06). */
function validar(c: unknown): Cliente {
  if (!ehCliente(c)) throw new ApiError('Recebemos dados do cliente em formato inválido.');
  return c;
}

const lerClientes = () => ler(KEY_CLIENTES, ehCliente);

export const clientesService = {
  async buscarPorId(id: number): Promise<Cliente> {
    if (API_MODE === 'real') return validar(await http.get<unknown>(`/api/clientes/${id}`));
    await esperar(300);
    simularFalhaSeAtiva();
    const c = lerClientes().find((x) => x.id === id);
    if (!c) throw new ApiError('Cliente não encontrado.', 404);
    return c;
  },

  async criar(dados: NovoCliente): Promise<Cliente> {
    if (API_MODE === 'real') return validar(await http.post<unknown>('/api/clientes', dados));
    await esperar();
    simularFalhaSeAtiva();
    const todos = lerClientes();
    const novo: Cliente = { id: proximoId(todos), ...dados };
    gravar(KEY_CLIENTES, [...todos, novo]);
    return novo;
  },

  async atualizar(id: number, dados: NovoCliente): Promise<Cliente> {
    if (API_MODE === 'real') return validar(await http.put<unknown>(`/api/clientes/${id}`, dados));
    await esperar();
    simularFalhaSeAtiva();
    const todos = lerClientes();
    if (!todos.some((c) => c.id === id)) throw new ApiError('Cliente não encontrado.', 404);
    const atualizado: Cliente = { id, ...dados };
    gravar(KEY_CLIENTES, todos.map((c) => (c.id === id ? atualizado : c)));
    return atualizado;
  },
};
