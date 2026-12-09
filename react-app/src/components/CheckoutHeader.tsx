import { Link } from 'react-router-dom';
import { Icon } from './Icon';

interface Voltar {
  para: string;
  rotulo: string;
}

interface CheckoutHeaderProps {
  etapa: 1 | 2;
  nomeEtapa: string;
  voltarMobile: Voltar;
  voltarDesktop: Voltar;
  bloqueado?: boolean; // durante o envio do pedido
}

/** Cabeçalho das etapas: voltar + "Etapa X de 2". */
export function CheckoutHeader({ etapa, nomeEtapa, voltarMobile, voltarDesktop, bloqueado }: CheckoutHeaderProps) {
  const link = ({ para, rotulo }: Voltar, classe: string) => (
    <Link
      to={para}
      className={`btn btn--ghost ${classe}`}
      aria-disabled={bloqueado || undefined}
      onClick={(e) => bloqueado && e.preventDefault()}
    >
      <Icon name="arrow_back" />
      {rotulo}
    </Link>
  );

  return (
    <header className="header">
      <div className="header__inner header__inner--checkout">
        {link(voltarMobile, 'only-mobile')}
        {link(voltarDesktop, 'only-desktop')}
        <p className="etapa">
          Etapa {etapa} de 2<span className="only-desktop"> · {nomeEtapa}</span>
        </p>
      </div>
    </header>
  );
}
