import { useEffect, useRef } from 'react';

/** Diz se a tela ainda está aberta quando uma chamada demorada termina. */
export function useMontado() {
  const montado = useRef(false);
  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);
  return montado;
}
