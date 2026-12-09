import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/** Marca colocada nos links do cardápio que abrem um modal. */
export const ABERTO_DO_CARDAPIO = { doCardapio: true };

/**
 * Fecha o modal sem criar entrada nova no histórico. Aberto a partir do cardápio: volta uma página.
 * Aberto por link direto ou por outra tela: troca o endereço pelo do cardápio.
 */
export function useFecharModal() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const doCardapio = Boolean((state as { doCardapio?: boolean } | null)?.doCardapio);

  return useCallback(() => {
    if (doCardapio) navigate(-1);
    else navigate('/', { replace: true });
  }, [doCardapio, navigate]);
}
