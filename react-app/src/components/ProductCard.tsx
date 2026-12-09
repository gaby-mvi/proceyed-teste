import { Link } from 'react-router-dom';
import { ABERTO_DO_CARDAPIO } from '../hooks/useFecharModal';
import type { Produto } from '../types';
import { estaDisponivel } from '../utils/cart';
import { formatarMoeda } from '../utils/formatters';
import { Icon } from './Icon';
import { ProdutoImagem } from './ProdutoImagem';

interface ProductCardProps {
  produto: Produto;
  onAdicionar: (produto: Produto) => void;
}

export function ProductCard({ produto, onAdicionar }: ProductCardProps) {
  const { id, nome, descricao, preco, categoria, imagem } = produto;
  const disponivel = estaDisponivel(produto);

  return (
    <article className={`card ${disponivel ? '' : 'card--unavailable'}`}>
      <div className="card__media">
        <ProdutoImagem src={imagem} nome={nome} width={640} height={480} />
        {!disponivel && (
          <span className="badge">
            <Icon name="block" />
            Indisponível
          </span>
        )}
      </div>

      <div className="card__body">
        <p className="card__category">{categoria}</p>
        <h2 className="card__title">
          {/* "Link esticado": o ::after deste link cobre o card todo, então o card inteiro abre o detalhe,
              mas só existe UM link para teclado e leitor de tela. */}
          <Link to={`/produto/${id}`} state={ABERTO_DO_CARDAPIO} className="card__link">{nome}</Link>
        </h2>
        <p className="card__desc">{descricao}</p>

        <div className="card__footer">
          <p className="price tabular">{formatarMoeda(preco)}</p>
          <button
            type="button"
            className="btn btn--accent"
            disabled={!disponivel}
            onClick={() => onAdicionar(produto)}
            aria-label={disponivel ? `Adicionar ${nome} ao carrinho` : `${nome} está indisponível`}
          >
            {disponivel ? (
              <>
                <Icon name="add" />
                Adicionar
              </>
            ) : (
              'Indisponível'
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
