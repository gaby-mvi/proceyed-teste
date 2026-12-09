import type { StatusPedido } from '../types';
import { infoStatus } from '../utils/statusPedido';
import { Icon } from './Icon';

/** Ícone + texto: o status não depende só de cor. Usado no comprovante e no histórico. */
export function SeloStatus({ status }: { status: StatusPedido }) {
  const { rotulo, icone } = infoStatus(status);
  return (
    <span className={`selo ${status === 'CANCELADO' ? 'selo--cancelado' : ''}`}>
      <Icon name={icone} />
      <span className="sr-only">Status do pedido: </span>
      {rotulo}
    </span>
  );
}
