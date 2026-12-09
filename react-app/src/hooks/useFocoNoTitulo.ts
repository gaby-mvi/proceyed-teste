import { useCallback } from 'react';

/**
 * Ao trocar de tela, volta ao topo e leva o foco para o título: quem usa teclado ou leitor de tela
 * percebe que mudou de página. Use como `ref` de um h1 com tabIndex={-1}.
 */
export function useFocoNoTitulo() {
  return useCallback((titulo: HTMLHeadingElement | null) => {
    if (!titulo) return;
    window.scrollTo(0, 0);
    titulo.focus({ preventScroll: true });
  }, []);
}
