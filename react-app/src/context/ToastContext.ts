import { createContext } from 'react';

export type TipoToast = 'sucesso' | 'erro' | 'info';
export interface Toast {
  id: number;
  tipo: TipoToast;
  mensagem: string;
}
export interface ToastContextValue {
  mostrar: (mensagem: string, tipo?: TipoToast) => void;
  fechar: (id: number) => void;
  toasts: Toast[];
}

export const ToastContext = createContext<ToastContextValue | null>(null);
