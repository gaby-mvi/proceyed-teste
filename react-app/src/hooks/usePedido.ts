import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../services/http';
import { pedidosService } from '../services/pedidosService';
import type { Pedido } from '../types';

type Estado =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'notfound' }
  | { status: 'success'; pedido: Pedido };

/** Busca um pedido pelo id da URL. Será reaproveitado pelo comprovante (Dia 5). */
export function usePedido(id: number) {
  const [estado, setEstado] = useState<Estado>({ status: 'loading' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false;
    pedidosService
      .buscarPorId(id)
      .then((pedido) => !cancelado && setEstado({ status: 'success', pedido }))
      .catch((e: unknown) => {
        if (cancelado) return;
        if (e instanceof ApiError && e.status === 404) setEstado({ status: 'notfound' });
        else setEstado({ status: 'error', message: e instanceof Error ? e.message : 'Não foi possível carregar o pedido.' });
      });
    return () => {
      cancelado = true;
    };
  }, [id, tentativa]);

  const recarregar = useCallback(() => {
    setEstado({ status: 'loading' });
    setTentativa((n) => n + 1);
  }, []);

  return { ...estado, recarregar };
}
