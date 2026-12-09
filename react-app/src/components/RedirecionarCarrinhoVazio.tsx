import { useEffect, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { useToast } from '../hooks/useToast';

/** Identificação e revisão não fazem sentido sem itens: avisa e volta ao cardápio. */
export function RedirecionarCarrinhoVazio() {
  const { mostrar } = useToast();
  const avisou = useRef(false); // o StrictMode roda o efeito 2x em desenvolvimento

  useEffect(() => {
    if (avisou.current) return;
    avisou.current = true;
    mostrar('Seu carrinho está vazio. Escolha um prato para continuar.', 'info');
  }, [mostrar]);

  return <Navigate to="/" replace />;
}
