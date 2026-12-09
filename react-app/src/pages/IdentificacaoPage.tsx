import { CheckoutHeader } from '../components/CheckoutHeader';
import { ClienteForm } from '../components/ClienteForm';
import { RedirecionarCarrinhoVazio } from '../components/RedirecionarCarrinhoVazio';
import { ResumoItens } from '../components/ResumoItens';
import { StateMessage } from '../components/StateMessage';
import { useCart } from '../hooks/useCart';
import { useCliente } from '../hooks/useCliente';
import { useFocoNoTitulo } from '../hooks/useFocoNoTitulo';

/** Rota /identificacao — Etapa 1 de 2 (RF-01). */
export function IdentificacaoPage() {
  const { itens, total } = useCart();
  const { estado, recarregar } = useCliente();
  const tituloRef = useFocoNoTitulo();

  if (itens.length === 0) return <RedirecionarCarrinhoVazio />;

  return (
    <>
      <CheckoutHeader
        etapa={1}
        nomeEtapa="Identificação"
        voltarMobile={{ para: '/carrinho', rotulo: 'Carrinho' }}
        voltarDesktop={{ para: '/', rotulo: 'Voltar ao cardápio' }}
      />
      <main id="conteudo" className="page page--checkout">
        <div className="intro">
          <h1 ref={tituloRef} tabIndex={-1} className="intro__title checkout__titulo">Seus dados para entrega</h1>
          <p className="intro__text">Preencha onde entregamos seu pedido. O pagamento é feito na entrega.</p>
        </div>

        <div className="checkout">
          <div className="checkout__principal">
            {estado.status === 'loading' && (
              <div className="bloco" role="status">
                <p className="bloco__texto">Carregando seus dados…</p>
                <div className="skeleton__line skeleton__line--short" aria-hidden="true" />
                <div className="skeleton__line" aria-hidden="true" />
                <div className="skeleton__line" aria-hidden="true" />
              </div>
            )}

            {estado.status === 'error' && (
              <StateMessage
                tipo="erro"
                icone="error"
                titulo="Não deu para carregar seus dados"
                texto={estado.message}
                acao={<button type="button" className="btn btn--primary" onClick={recarregar}>Tentar novamente</button>}
              />
            )}

            {(estado.status === 'vazio' || estado.status === 'success') && (
              <ClienteForm inicial={estado.status === 'success' ? estado.cliente : null} />
            )}
          </div>

          <ResumoItens itens={itens} total={total} />
        </div>
      </main>
    </>
  );
}
