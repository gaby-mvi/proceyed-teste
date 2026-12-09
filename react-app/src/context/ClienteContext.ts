import { createContext } from 'react';
import type { Cliente, NovoCliente } from '../types';

export type EstadoCliente =
  | { status: 'vazio' } // ninguém identificado ainda
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; cliente: Cliente };

export interface ClienteContextValue {
  estado: EstadoCliente;
  /** Cria (POST) ou atualiza (PUT). Lança o erro para o formulário mostrar. */
  salvar: (dados: NovoCliente) => Promise<Cliente>;
  recarregar: () => void;
}

export const ClienteContext = createContext<ClienteContextValue | null>(null);
