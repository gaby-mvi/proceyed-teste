import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { ABERTO_DO_CARDAPIO } from '../hooks/useFecharModal';
import { formatarMoeda } from '../utils/formatters';
import { Icon } from './Icon';

/** Barra fixa no rodapé do celular: carrinho sempre à mão (UX-05). Some no tablet/desktop (usam o Header). */
export function CartBar() {
  const { totalItens, total } = useCart();
  const { pathname } = useLocation();
  if (totalItens === 0 || pathname !== '/') return null;

  return (
    <div className="cartbar">
      <Link to="/carrinho" state={ABERTO_DO_CARDAPIO} className="btn btn--primary cartbar__link">
        <span key={totalItens} className="tabular pulso">
          {totalItens} {totalItens === 1 ? 'item' : 'itens'} · {formatarMoeda(total)}
        </span>
        <span className="cartbar__go">
          Ver carrinho <Icon name="arrow_forward" />
        </span>
      </Link>
    </div>
  );
}
