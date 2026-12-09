import { useCallback, useEffect, useState } from 'react';
import { produtosService } from '../services/produtosService';
import type { Produto } from '../types';

type Estado =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; produtos: Produto[] };

/** Busca o cardápio e expõe os 3 estados + `recarregar` (botão "Tentar novamente"). */
export function useProdutos() {
  const [estado, setEstado] = useState<Estado>({ status: 'loading' });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false; // evita setState se o componente sumir antes da resposta
    produtosService
      .listar()
      .then((produtos) => !cancelado && setEstado({ status: 'success', produtos }))
      .catch((e: unknown) => {
        if (cancelado) return;
        setEstado({
          status: 'error',
          message: e instanceof Error ? e.message : 'Não foi possível carregar o cardápio.',
        });
      });
    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  const recarregar = useCallback(() => {
    setEstado({ status: 'loading' });
    setTentativa((n) => n + 1);
  }, []);

  return { ...estado, recarregar };
}

/** Tipo do que o hook devolve: reaproveitado pelas rotas filhas (detalhe) via Outlet context. */
export type ProdutosState = ReturnType<typeof useProdutos>;
