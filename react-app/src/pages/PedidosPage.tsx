import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Logo } from '../components/Logo';
import { PedidoCard } from '../components/PedidoCard';
import { StateMessage } from '../components/StateMessage';
import { useCliente } from '../hooks/useCliente';
import { useFocoNoTitulo } from '../hooks/useFocoNoTitulo';
import { usePedidos } from '../hooks/usePedidos';

const irAoCardapio = <Link to="/" className="btn btn--primary">Ver cardápio</Link>;

/** Rota /pedidos: histórico do cliente identificado neste navegador (RF-07). */
export function PedidosPage() {
  const { estado, recarregar } = useCliente();
  const tituloRef = useFocoNoTitulo();

  return (
    <>
      <header className="header">
        <div className="header__inner header__inner--pedido">
          <Link to="/" className="btn btn--ghost">
            <Icon name="arrow_back" />
            Cardápio
          </Link>
          <Link to="/" className="header__brand">
            <Logo />
            <span className="header__name">Rosa dos Ventos</span>
          </Link>
        </div>
      </header>

      <main id="conteudo" className="page page--historico">
        <div className="intro">
          <h1 ref={tituloRef} tabIndex={-1} className="intro__title checkout__titulo">Seus pedidos</h1>
          <p className="intro__text">Toque em um pedido para abrir o comprovante.</p>
        </div>

        {estado.status === 'loading' && <Carregando />}

        {estado.status === 'error' && <Erro mensagem={estado.message} onTentar={recarregar} />}

        {estado.status === 'vazio' && (
          <StateMessage
            icone="receipt"
            titulo="Nenhum cliente identificado"
            texto="O histórico aparece depois do seu primeiro pedido neste navegador."
            acao={irAoCardapio}
          />
        )}

        {estado.status === 'success' && <Lista key={estado.cliente.id} clienteId={estado.cliente.id} />}
      </main>
    </>
  );
}

function Lista({ clienteId }: { clienteId: number }) {
  const dados = usePedidos(clienteId);

  if (dados.status === 'loading') return <Carregando />;
  if (dados.status === 'error') return <Erro mensagem={dados.message} onTentar={dados.recarregar} />;
  if (dados.pedidos.length === 0) {
    return (
      <StateMessage
        icone="receipt"
        titulo="Você ainda não fez pedidos"
        texto="Quando confirmar um pedido, ele aparece aqui."
        acao={irAoCardapio}
      />
    );
  }

  return (
    <ul className="historico">
      {dados.pedidos.map((pedido) => (
        <li key={pedido.id}>
          <PedidoCard pedido={pedido} />
        </li>
      ))}
    </ul>
  );
}

function Carregando() {
  return (
    <div aria-busy="true">
      <p className="sr-only" role="status">Carregando seus pedidos…</p>
      <ul className="historico" aria-hidden="true">
        {[1, 2, 3].map((i) => (
          <li key={i} className="bloco skeleton">
            <div className="skeleton__line skeleton__line--short" />
            <div className="skeleton__line" />
            <div className="skeleton__line skeleton__line--short" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Erro({ mensagem, onTentar }: { mensagem: string; onTentar: () => void }) {
  return (
    <StateMessage
      tipo="erro"
      icone="error"
      titulo="Não deu para carregar seus pedidos"
      texto={mensagem}
      acao={<button type="button" className="btn btn--primary" onClick={onTentar}>Tentar novamente</button>}
    />
  );
}
