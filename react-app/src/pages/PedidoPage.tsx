import { Link, useParams } from 'react-router-dom';
import { Comprovante } from '../components/Comprovante';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { SeloStatus } from '../components/SeloStatus';
import { StateMessage } from '../components/StateMessage';
import { useFocoNoTitulo } from '../hooks/useFocoNoTitulo';
import { usePedido } from '../hooks/usePedido';
import { infoStatus } from '../utils/statusPedido';

const voltar = <Link to="/" className="btn btn--outline">Voltar ao cardápio</Link>;
const historico = <Link to="/pedidos" className="btn btn--ghost">Ver meus pedidos</Link>;

/** Rota /pedido/:id: confirmação e comprovante completo, com impressão (RF-08). */
export function PedidoPage() {
  const { id } = useParams();
  // key: trocar de pedido recomeça do "carregando"
  return <Confirmacao key={id} id={Number(id)} />;
}

function Confirmacao({ id }: { id: number }) {
  const dados = usePedido(id);
  const tituloRef = useFocoNoTitulo();
  const status = dados.status === 'success' ? infoStatus(dados.pedido.status) : null;

  return (
    <>
      <header className="header">
        <div className="header__inner header__inner--pedido">
          <Link to="/" className="header__brand">
            <Logo />
            <span className="header__name">Rosa dos Ventos</span>
          </Link>
          {dados.status === 'success' && <SeloStatus status={dados.pedido.status} />}
        </div>
      </header>

      <main id="conteudo" className="page page--pedido">
        {dados.status === 'loading' && (
          <div className="bloco" role="status">
            <p className="bloco__texto">Carregando seu pedido…</p>
            <div className="skeleton__line" aria-hidden="true" />
            <div className="skeleton__line skeleton__line--short" aria-hidden="true" />
          </div>
        )}

        {dados.status === 'error' && (
          <>
            <h1 ref={tituloRef} tabIndex={-1} className="sr-only">Erro ao carregar o pedido</h1>
            <StateMessage
              tipo="erro"
              icone="error"
              titulo="Não deu para carregar o pedido"
              texto={dados.message}
              acao={<button type="button" className="btn btn--primary" onClick={dados.recarregar}>Tentar novamente</button>}
            />
            <div className="acoes">
              {voltar}
              {historico}
            </div>
          </>
        )}

        {dados.status === 'notfound' && (
          <>
            <h1 ref={tituloRef} tabIndex={-1} className="sr-only">Pedido não encontrado</h1>
            <StateMessage icone="search_off" titulo="Pedido não encontrado" texto="Confira o endereço ou volte ao cardápio." acao={voltar} />
            <div className="acoes">{historico}</div>
          </>
        )}

        {dados.status === 'success' && status && (
          <>
            <div className={`confirmacao ${dados.pedido.status === 'CANCELADO' ? 'confirmacao--cancelado' : ''}`}>
              <Icon
                name={dados.pedido.status === 'CANCELADO' ? 'cancel' : 'check_circle'}
                className="confirmacao__icone"
              />
              <h1 ref={tituloRef} tabIndex={-1} className="intro__title checkout__titulo">{status.titulo}</h1>
              <p className="intro__text">{status.texto}</p>
            </div>

            <Comprovante pedido={dados.pedido} />

            <div className="acoes">
              <button type="button" className="btn btn--primary" onClick={() => window.print()}>
                <Icon name="print" />
                Imprimir comprovante
              </button>
              {voltar}
              {historico}
            </div>
          </>
        )}
      </main>
    </>
  );
}
