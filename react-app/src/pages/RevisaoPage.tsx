import { Link, Navigate } from 'react-router-dom';
import { AvisoPagamento } from '../components/AvisoPagamento';
import { CheckoutHeader } from '../components/CheckoutHeader';
import { Icon } from '../components/Icon';
import { ItemRevisao } from '../components/ItemRevisao';
import { RedirecionarCarrinhoVazio } from '../components/RedirecionarCarrinhoVazio';
import { StateMessage } from '../components/StateMessage';
import { useCart } from '../hooks/useCart';
import { useCliente } from '../hooks/useCliente';
import { useConfirmarPedido } from '../hooks/useConfirmarPedido';
import { useFocoNoTitulo } from '../hooks/useFocoNoTitulo';
import { useProdutos } from '../hooks/useProdutos';
import { useToast } from '../hooks/useToast';
import { formatarMoeda } from '../utils/formatters';
import { conferirCarrinho, type ProblemaItem } from '../utils/revisao';

/** Rota /revisao — Etapa 2 de 2 (RF-06). */
export function RevisaoPage() {
  const { itens, total, remover, sincronizarProduto } = useCart();
  const { estado, recarregar } = useCliente();
  const { mostrar } = useToast();
  const catalogo = useProdutos(); // catálogo atual, para conferir o carrinho
  const { confirmar, enviando, concluido, erro } = useConfirmarPedido(catalogo.recarregar);
  const tituloRef = useFocoNoTitulo();

  // Derivado a cada render (não é estado): ao ajustar o carrinho, o aviso some sozinho.
  const problemas = catalogo.status === 'success' ? conferirCarrinho(itens, catalogo.produtos) : [];

  if (itens.length === 0) return concluido ? null : <RedirecionarCarrinhoVazio />;
  if (estado.status === 'vazio') return <Navigate to="/identificacao" replace />;

  const cliente = estado.status === 'success' ? estado.cliente : null;
  const podeConfirmar = !!cliente && catalogo.status === 'success' && problemas.length === 0 && !enviando;

  function ajustar(p: ProblemaItem) {
    if (!p.produto) return;
    sincronizarProduto(p.produto);
    mostrar(`${p.nome} atualizado no pedido.`, 'sucesso');
  }

  function removerProduto(p: ProblemaItem) {
    itens.filter((i) => i.produtoId === p.produtoId).forEach((i) => remover(i.chave));
    mostrar(`${p.nome} removido do pedido.`, 'info');
  }

  return (
    <>
      <CheckoutHeader
        etapa={2}
        nomeEtapa="Revisão"
        bloqueado={enviando}
        voltarMobile={{ para: '/identificacao', rotulo: 'Seus dados' }}
        voltarDesktop={{ para: '/identificacao', rotulo: 'Voltar para seus dados' }}
      />
      <main id="conteudo" className="page page--checkout page--revisao">
        <h1 ref={tituloRef} tabIndex={-1} className="intro__title checkout__titulo">Confira seu pedido</h1>

        <div className="checkout checkout--revisao">
          <div className="checkout__principal">
            {estado.status === 'loading' && (
              <div className="bloco" role="status">
                <p className="bloco__texto">Carregando seus dados…</p>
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

            {cliente && (
              <section className="bloco revisao__bloco" aria-labelledby="entrega-titulo">
                <div className="bloco__cabeca">
                  <h2 id="entrega-titulo" className="bloco__titulo">
                    <span className="only-desktop">Endereço de entrega</span>
                    <span className="only-mobile">Entrega</span>
                  </h2>
                  {!enviando && (
                    <Link to="/identificacao" className="btn btn--ghost" aria-label="Alterar dados de entrega">
                      Alterar
                    </Link>
                  )}
                </div>
                <p className="bloco__texto">
                  <strong>{cliente.nome}</strong> · {cliente.telefone}
                  <span className="only-desktop"> · {cliente.email}</span>
                </p>
                <p className="bloco__texto">
                  {cliente.endereco.logradouro}, {cliente.endereco.numero}
                  {cliente.endereco.complemento && ` — ${cliente.endereco.complemento}`}
                </p>
                <p className="bloco__texto">{cliente.endereco.bairro}, {cliente.endereco.cidade}</p>
              </section>
            )}

            <section className="bloco revisao__bloco" aria-labelledby="itens-titulo">
              <div className="bloco__cabeca">
                <h2 id="itens-titulo" className="bloco__titulo">Itens do pedido</h2>
                {!enviando && (
                  <Link to="/carrinho" className="btn btn--ghost" aria-label="Alterar itens do pedido">
                    Alterar
                  </Link>
                )}
              </div>
              <ul className="linhas">
                {itens.map((item) => (
                  <ItemRevisao
                    key={item.chave}
                    item={item}
                    problema={problemas.find((p) => p.chave === item.chave)}
                    bloqueado={enviando}
                    onAjustar={ajustar}
                    onRemover={removerProduto}
                  />
                ))}
              </ul>
              <p className="total only-mobile">
                <span>Total</span>
                <strong className="tabular">{formatarMoeda(total)}</strong>
              </p>
            </section>

            <AvisoPagamento className="only-mobile" />
          </div>

          {/* Celular/tablet: rodapé fixo só com avisos e botão. Desktop: coluna "Resumo". */}
          <aside className="revisao__resumo" aria-label="Resumo">
            <div className="revisao__resumo-info only-desktop">
              <h2 className="bloco__titulo">Resumo</h2>
              <p className="total">
                <span>Total do pedido</span>
                <strong className="tabular">{formatarMoeda(total)}</strong>
              </p>
              <AvisoPagamento />
            </div>

            {catalogo.status === 'error' && (
              <div className="notice notice--warn revisao__aviso" role="alert">
                <Icon name="error" />
                <span>Não conseguimos conferir o cardápio. {catalogo.message}</span>
                <button type="button" className="btn btn--outline" onClick={catalogo.recarregar}>Conferir de novo</button>
              </div>
            )}

            {problemas.length > 0 && (
              <p id="motivo-bloqueio" className="notice notice--warn revisao__aviso">
                <Icon name="error" /> Resolva os itens destacados para confirmar.
              </p>
            )}

            {erro && problemas.length === 0 && (
              <p className="notice notice--warn revisao__aviso" role="alert">
                <Icon name="error" />
                <span>{erro} Seu carrinho foi mantido.</span>
              </p>
            )}

            <button
              type="button"
              className="btn btn--accent revisao__confirmar"
              disabled={!podeConfirmar}
              aria-busy={enviando}
              aria-describedby={problemas.length > 0 ? 'motivo-bloqueio' : undefined}
              onClick={() => cliente && confirmar(cliente.id)}
            >
              {enviando
                ? 'Confirmando…'
                : catalogo.status === 'loading'
                  ? 'Conferindo cardápio…'
                  : erro
                    ? 'Tentar novamente'
                    : 'Confirmar pedido'}
            </button>
          </aside>
        </div>
      </main>
    </>
  );
}
