import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ToastViewport } from '../components/ToastViewport';
import { ToastContext, type Toast, type TipoToast } from './ToastContext';

const DURACAO_MS = 4500;
const MAXIMO_NA_TELA = 3;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const proximoId = useRef(1);
  const timers = useRef(new Map<number, number>());

  const fechar = useCallback((id: number) => {
    window.clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setToasts((lista) => lista.filter((t) => t.id !== id));
  }, []);

  const mostrar = useCallback(
    (mensagem: string, tipo: TipoToast = 'info') => {
      const id = proximoId.current++;
      setToasts((lista) => [...lista.slice(-(MAXIMO_NA_TELA - 1)), { id, tipo, mensagem }]);
      timers.current.set(id, window.setTimeout(() => fechar(id), DURACAO_MS));
    },
    [fechar],
  );

  // Ao sair da tela, cancela os relógios pendentes.
  useEffect(() => {
    const ativos = timers.current;
    return () => ativos.forEach((t) => window.clearTimeout(t));
  }, []);

  const valor = useMemo(() => ({ mostrar, fechar, toasts }), [mostrar, fechar, toasts]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <ToastViewport />
    </ToastContext.Provider>
  );
}
