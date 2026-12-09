import produtosJson from '../data/produtos.json';
import type { Produto } from '../types';
import { API_MODE } from './config';
import { ApiError, http } from './http';
import { esperar, simularFalhaSeAtiva } from './mock/db';
import { ehProduto } from './validadores';

/** Não confiamos cegamente na resposta: item inválido vira erro amigável (RNF-06). */
function validar(lista: unknown): Produto[] {
  if (!Array.isArray(lista) || !lista.every(ehProduto)) {
    throw new ApiError('Recebemos dados do cardápio em formato inválido.');
  }
  return lista;
}

export const produtosService = {
  async listar(): Promise<Produto[]> {
    if (API_MODE === 'real') return validar(await http.get<unknown>('/api/produtos'));
    await esperar();
    simularFalhaSeAtiva();
    return validar(produtosJson);
  },

  async buscarPorId(id: number): Promise<Produto> {
    if (API_MODE === 'real') {
      const p = await http.get<unknown>(`/api/produtos/${id}`);
      if (!ehProduto(p)) throw new ApiError('Recebemos dados do produto em formato inválido.');
      return p;
    }
    const achado = (await this.listar()).find((p) => p.id === id);
    if (!achado) throw new ApiError('Produto não encontrado.', 404);
    return achado;
  },
};
