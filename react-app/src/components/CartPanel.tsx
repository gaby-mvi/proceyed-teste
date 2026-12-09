import { useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useFecharModal } from '../hooks/useFecharModal';
import { useToast } from '../hooks/useToast';
import { unidadesRestantes, subtotalDoItem } from '../utils/cart';
import { formatarMoeda } from '../utils/formatters';
import { Icon } from './Icon';
import { Modal } from './Modal';
import { ProdutoImagem } from './ProdutoImagem';
import { QuantityStepper } from './QuantityStepper';
import { StateMessage } from './StateMessage';

/** Rota /carrinho: tela cheia no celular, gaveta lateral no tablet/desktop. */
export function CartPanel() {
  const navigate = useNavigate();
  const { itens, total, totalItens, definirQuantidade, remover } = useCart();
  const { mostrar } = useToast();
  const fechar = useFecharModal();

  return (
    <Modal variante="drawer" titleId="carrinho-titulo" onClose={fechar}>
      <header className="cart__head">
        <button type="button" className="btn btn--ghost cart__back" onClick={fechar} aria-label="Voltar ao cardápio">
          <Icon name="arrow_back" className="cart__back-icon" />
          <span className="cart__back-label">Cardápio</span>
          <Icon name="close" className="cart__close-icon" />
        </button>
        <div className="cart__headtext">
          <h1 id="carrinho-titulo" className="cart__title">Seu carrinho</h1>
          <p className="cart__count">
            {totalItens} {totalItens === 1 ? 'item selecionado' : 'itens selecionados'}
          </p>
        </div>
      </header>

      {itens.length === 0 ? (
        <div className="cart__empty">
          <StateMessage
            icone="shopping_bag"
            titulo="Seu carrinho está vazio"
            texto="Escolha um prato no cardápio para começar o pedido."
            acao={<button type="button" className="btn btn--primary" onClick={fechar}>Ver cardápio</button>}
          />
        </div>
      ) : (
        <>
          <div className="cart__scroll">
            <button type="button" className="btn btn--ghost cart__more" onClick={fechar}>
              <Icon name="add" /> Adicionar mais
            </button>
            <ul className="cart__list">
              {itens.map((item) => {
                const max = unidadesRestantes(itens, { id: item.produtoId, estoque: item.estoque }, item.chave) + item.quantidade;
                return (
                  <li key={item.chave} className="cart-item">
                    <div className="cart-item__top">
                      <div className="cart-item__img">
                        <ProdutoImagem src={item.imagem} nome={item.nome} width={96} height={96} />
                      </div>
                      <div className="cart-item__info">
                        <div className="cart-item__row">
                          <h2 className="cart-item__name">{item.nome}</h2>
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={`Remover ${item.nome}`}
                            onClick={() => {
                              remover(item.chave);
                              mostrar(`${item.nome} removido do carrinho.`, 'info');
                            }}
                          >
                            <Icon name="delete" />
                          </button>
                        </div>
                        <p className="cart-item__meta">
                          {item.observacao && <>{item.observacao} · </>}
                          {formatarMoeda(item.precoUnitario)} cada
                        </p>
                      </div>
                    </div>
                    <div className="cart-item__bottom">
                      <div>
                        <QuantityStepper
                          valor={item.quantidade}
                          max={max}
                          rotulo={`Quantidade de ${item.nome}`}
                          onChange={(n) => {
                            const r = definirQuantidade(item.chave, n);
                            if (!r.ok) mostrar(r.motivo, 'erro');
                          }}
                        />
                        {item.quantidade >= max && <p className="cart-item__max">Máximo disponível</p>}
                      </div>
                      <p className="price tabular">{formatarMoeda(subtotalDoItem(item))}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <footer className="cart__footer">
            <div className="cart__total">
              <span>Total do pedido</span>
              <strong className="tabular">{formatarMoeda(total)}</strong>
            </div>
            <button
              type="button"
              className="btn btn--primary cart__continue"
              onClick={() => navigate('/identificacao')}
            >
              Continuar
            </button>
          </footer>
        </>
      )}
    </Modal>
  );
}
