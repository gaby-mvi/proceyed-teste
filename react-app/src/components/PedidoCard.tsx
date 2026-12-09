import { Link } from 'react-router-dom';
import type { Pedido } from '../types';
import { formatarDataHora, formatarMoeda, formatarNumeroPedido } from '../utils/formatters';
import { Icon } from './Icon';
import { SeloStatus } from './SeloStatus';

/** Linha do histórico: o cartão inteiro é um único link para o comprovante. */
export function PedidoCard({ pedido }: { pedido: Pedido }) {
  // Conta unidades (2× X-Rosa = 2 itens), como o carrinho.
  const quantidade = pedido.itens.reduce((soma, item) => soma + item.quantidade, 0);

  return (
    <Link to={`/pedido/${pedido.id}`} className="pedido-card">
      <span className="pedido-card__info">
        <span className="pedido-card__linha">
          <strong className="pedido-card__numero tabular">{formatarNumeroPedido(pedido.numero)}</strong>
          <SeloStatus status={pedido.status} />
        </span>
        <time className="pedido-card__meta tabular" dateTime={pedido.data}>{formatarDataHora(pedido.data)}</time>
        <span className="pedido-card__linha">
          <span className="pedido-card__meta">{quantidade} {quantidade === 1 ? 'item' : 'itens'}</span>
          <strong className="tabular">{formatarMoeda(pedido.total)}</strong>
        </span>
      </span>
      <Icon name="chevron_right" className="text-primary" />
    </Link>
  );
}
