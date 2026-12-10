import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { ABERTO_DO_CARDAPIO } from '../hooks/useFecharModal';
import { Icon } from './Icon';
import { Logo } from './Logo';

export function Header() {
  const { totalItens } = useCart();
  const { pathname } = useLocation();

  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__brand">
          <Logo />
          <span className="header__name">Rosa dos Ventos</span>
        </Link>
        <div className="header__acoes">
          {/* No celular o texto fica só para leitor de tela: não cabe ao lado da marca em 360px. */}
          <Link to="/pedidos" className="btn btn--ghost header__pedidos" title="Meus pedidos">
            <Icon name="receipt" />
            <span className="header__pedidos-rotulo">Meus pedidos</span>
          </Link>
          <Link
            to="/carrinho"
            state={pathname === '/' ? ABERTO_DO_CARDAPIO : undefined}
            data-foco-reserva
            className="btn btn--outline"
            aria-label={`Abrir carrinho com ${totalItens} ${totalItens === 1 ? 'item' : 'itens'}`}
          >
            <Icon name="shopping_bag" className="text-primary" />
            {/* key: ao mudar o número o span é recriado, e a animação "pulso" roda de novo */}
            <span key={totalItens} className={`tabular ${totalItens > 0 ? 'pulso' : ''}`}>{totalItens}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
