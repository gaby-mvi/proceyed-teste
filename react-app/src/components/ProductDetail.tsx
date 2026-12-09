import { useState } from 'react';
import { useOutletContext, useParams } from 'react-router-dom';
import { useAdicionarAoCarrinho } from '../hooks/useAdicionarAoCarrinho';
import { useCart } from '../hooks/useCart';
import { useFecharModal } from '../hooks/useFecharModal';
import type { ProdutosState } from '../hooks/useProdutos';
import type { Produto } from '../types';
import { estaDisponivel, unidadesRestantes } from '../utils/cart';
import { arredondar, formatarMoeda } from '../utils/formatters';
import { Icon } from './Icon';
import { Modal } from './Modal';
import { ProdutoImagem } from './ProdutoImagem';
import { QuantityStepper } from './QuantityStepper';
import { StateMessage } from './StateMessage';

const LIMITE_OBS = 140;

/** Rota /produto/:id. Aproveita o catálogo que o MenuPage já carregou (sem pedir de novo ao servidor). */
export function ProductDetail() {
  const { id } = useParams();
  const dados = useOutletContext<ProdutosState>();
  const fechar = useFecharModal();

  const produto = dados.status === 'success' ? dados.produtos.find((p) => p.id === Number(id)) : undefined;

  return (
    <Modal variante="sheet" titleId="detalhe-titulo" onClose={fechar}>
      {dados.status === 'loading' && (
        <div className="detail__state" role="status">
          <h1 id="detalhe-titulo" className="sr-only">Carregando produto</h1>
          <div className="skeleton__block detail__skeleton" aria-hidden="true" />
          <p>Carregando prato…</p>
        </div>
      )}

      {dados.status === 'error' && (
        <div className="detail__state">
          <h1 id="detalhe-titulo" className="sr-only">Erro ao carregar produto</h1>
          <StateMessage
            tipo="erro"
            icone="error"
            titulo="Não deu para carregar o prato"
            texto={dados.message}
            acao={<button type="button" className="btn btn--primary" onClick={dados.recarregar}>Tentar novamente</button>}
          />
        </div>
      )}

      {dados.status === 'success' && !produto && (
        <div className="detail__state">
          <h1 id="detalhe-titulo" className="sr-only">Prato não encontrado</h1>
          <StateMessage
            icone="search_off"
            titulo="Prato não encontrado"
            texto="Esse prato não está mais no cardápio."
            acao={<button type="button" className="btn btn--outline" onClick={fechar}>Voltar ao cardápio</button>}
          />
        </div>
      )}

      {produto && <DetalheConteudo produto={produto} onFechar={fechar} />}
    </Modal>
  );
}

function DetalheConteudo({ produto, onFechar }: { produto: Produto; onFechar: () => void }) {
  const { itens } = useCart();
  const adicionarAoCarrinho = useAdicionarAoCarrinho();
  const [quantidade, setQuantidade] = useState(1);
  const [observacao, setObservacao] = useState('');

  const restante = unidadesRestantes(itens, produto);
  const disponivel = estaDisponivel(produto);
  const podeAdicionar = disponivel && restante > 0;
  const qtdAtual = Math.min(quantidade, Math.max(restante, 1));
  const subtotal = arredondar(produto.preco * qtdAtual);

  function adicionar() {
    if (adicionarAoCarrinho(produto, qtdAtual, observacao)) onFechar();
  }

  return (
    <div className="detail">
      <button type="button" className="modal__close" onClick={onFechar} aria-label="Fechar detalhes do produto">
        <Icon name="close" />
      </button>

      <div className="detail__media">
        <ProdutoImagem src={produto.imagem} nome={produto.nome} width={800} height={600} />
      </div>

      <div className="detail__main">
        <div className="detail__body">
          <p className="card__category">{produto.categoria}</p>
          <div className="detail__titlerow">
            <h1 id="detalhe-titulo" className="detail__title">{produto.nome}</h1>
            <p className="price tabular">{formatarMoeda(produto.preco)}</p>
          </div>
          <p className="detail__desc">{produto.descricao}</p>

          {!disponivel && (
            <p className="notice notice--warn" role="status">
              <Icon name="block" /> Este prato está indisponível no momento.
            </p>
          )}
          {disponivel && restante <= 0 && (
            <p className="notice notice--info" role="status">
              <Icon name="info" /> Você já tem todas as unidades disponíveis deste prato no carrinho.
            </p>
          )}

          {podeAdicionar && (
            <label className="field">
              <span className="field__label">Observações (opcional)</span>
              <textarea
                className="input"
                rows={3}
                maxLength={LIMITE_OBS}
                placeholder="Ex.: sem cebola, ponto da carne bem passado, maionese à parte"
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
              />
              <span className="field__hint tabular">{observacao.length}/{LIMITE_OBS}</span>
            </label>
          )}
        </div>

        <div className="detail__footer">
          {podeAdicionar && (
            <QuantityStepper valor={qtdAtual} max={restante} onChange={setQuantidade} rotulo={`Quantidade de ${produto.nome}`} />
          )}
          <button type="button" className="btn btn--accent detail__cta" disabled={!podeAdicionar} onClick={adicionar}>
            <span>{disponivel ? 'Adicionar ao carrinho' : 'Indisponível'}</span>
            {podeAdicionar && <span className="tabular">{formatarMoeda(subtotal)}</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
