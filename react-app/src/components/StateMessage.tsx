import type { ReactNode } from 'react';
import { Icon } from './Icon';

interface StateMessageProps {
  icone: string;
  titulo: string;
  texto: string;
  /** erro é anunciado na hora (alert); os demais de forma educada (status). */
  tipo?: 'info' | 'erro';
  acao?: ReactNode;
}

/** Bloco reutilizável para estados vazio e erro (RF-09). */
export function StateMessage({ icone, titulo, texto, tipo = 'info', acao }: StateMessageProps) {
  return (
    <div className={`state state--${tipo}`} role={tipo === 'erro' ? 'alert' : 'status'}>
      <Icon name={icone} className="state__icon" />
      <h2 className="state__title">{titulo}</h2>
      <p className="state__text">{texto}</p>
      {acao}
    </div>
  );
}
