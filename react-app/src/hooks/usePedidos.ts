import { useCallback, useEffect, useState } from 'react';
import { pedidosService } from '../services/pedidosService';
import type { Pedido } from '../types';

type Estado =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; pedidos: Pedido[] };

/** Histórico de um cliente (RF-07). A ordenação já vem do serviço. */
export function usePedidos(clienteId: number) {
  const [estado, setEstado] = useState<Estado>({ status: 'loading' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false;
    pedidosService
      .listarPorCliente(clienteId)
      .then((pedidos) => !cancelado && setEstado({ status: 'success', pedidos }))
      .catch((e: unknown) => {
        if (cancelado) return;
        setEstado({ status: 'error', message: e instanceof Error ? e.message : 'Não foi possível carregar seus pedidos.' });
      });
    return () => {
      cancelado = true;
    };
  }, [clienteId, tentativa]);

  const recarregar = useCallback(() => {
    setEstado({ status: 'loading' });
    setTentativa((n) => n + 1);
  }, []);

  return { ...estado, recarregar };
}
