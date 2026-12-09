import { MOCK_LATENCY_MS } from '../config';
import { ApiError } from '../http';

// "Banco" fake em localStorage, só usado no modo mock.
export const KEY_CLIENTES = 'rdv:clientes';
export const KEY_PEDIDOS = 'rdv:pedidos';
const KEY_FALHA = 'rdv:mock:falha';
const KEY_CANCELADO = 'rdv:mock:cancelado';

/** Só devolve registros no formato esperado: dado corrompido é ignorado em vez de quebrar a tela. */
export function ler<T>(key: string, ehValido: (x: unknown) => x is T): T[] {
  try {
    const dados: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(dados) ? dados.filter(ehValido) : [];
  } catch {
    return []; // storage corrompido/bloqueado: começa vazio
  }
}

export function gravar<T>(key: string, dados: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(dados));
  } catch {
    throw new ApiError('Não foi possível salvar neste navegador. Verifique o espaço e as permissões.');
  }
}

export const esperar = (ms = MOCK_LATENCY_MS) => new Promise<void>((r) => setTimeout(r, ms));

function lerFlag(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Para ver um pedido cancelado (não existe botão de cancelar): no console,
 * `localStorage.setItem('rdv:mock:cancelado','1')` mostra o pedido de id 1 como cancelado.
 */
export const idCanceladoNoMock = (): number => Number(lerFlag(KEY_CANCELADO));

/**
 * Para demonstrar os estados de erro: no console, `localStorage.setItem('rdv:mock:falha','1')`
 * faz todo o mock falhar; `localStorage.removeItem('rdv:mock:falha')` volta ao normal.
 */
export function simularFalhaSeAtiva(): void {
  if (lerFlag(KEY_FALHA) === '1') {
    throw new ApiError('Falha simulada do servidor (modo mock).', 500);
  }
}

export const proximoId = (itens: { id: number }[]): number => itens.reduce((m, i) => Math.max(m, i.id), 0) + 1;
