import { useMemo, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { CategoryChips } from '../components/CategoryChips';
import { ProductGrid } from '../components/ProductGrid';
import { ProductSkeleton } from '../components/ProductSkeleton';
import { SearchBar } from '../components/SearchBar';
import { StateMessage } from '../components/StateMessage';
import { useAdicionarAoCarrinho } from '../hooks/useAdicionarAoCarrinho';
import { useProdutos } from '../hooks/useProdutos';
import { extrairCategorias, filtrarProdutos } from '../utils/filtros';

export function MenuPage() {
  const dados = useProdutos();
  const adicionarAoCarrinho = useAdicionarAoCarrinho();
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState<string | null>(null);

  const todos = useMemo(() => (dados.status === 'success' ? dados.produtos : []), [dados]);
  const categorias = useMemo(() => extrairCategorias(todos), [todos]);
  const visiveis = useMemo(() => filtrarProdutos(todos, { busca, categoria }), [todos, busca, categoria]);

  const limparFiltros = () => {
    setBusca('');
    setCategoria(null);
  };

  return (
    <>
      <section className="intro">
        <h1 className="intro__title">Cardápio do dia</h1>
        <p className="intro__text">
          Comida caseira feita na hora e lanches na chapa. Peça pelo celular para entrega no bairro ou retirada.
        </p>
      </section>

      <section aria-label="Busca e filtros" className="filters">
        <SearchBar valor={busca} onChange={setBusca} />
        {categorias.length > 0 && (
          <CategoryChips categorias={categorias} selecionada={categoria} onSelecionar={setCategoria} />
        )}
      </section>

      {dados.status === 'loading' && <ProductSkeleton />}

      {dados.status === 'error' && (
        <StateMessage
          tipo="erro"
          icone="error"
          titulo="Não deu para carregar o cardápio"
          texto={dados.message}
          acao={
            <button type="button" className="btn btn--primary" onClick={dados.recarregar}>
              Tentar novamente
            </button>
          }
        />
      )}

      {dados.status === 'success' && todos.length === 0 && (
        <StateMessage icone="restaurant_menu" titulo="Cardápio vazio por enquanto" texto="Volte em instantes: estamos atualizando os pratos." />
      )}

      {dados.status === 'success' && todos.length > 0 && (
        <>
          {/* aria-live: leitor de tela anuncia quantos pratos restaram após cada filtro */}
          <p className="count" aria-live="polite">
            {visiveis.length} {visiveis.length === 1 ? 'prato' : 'pratos'}
          </p>
          {visiveis.length === 0 ? (
            <StateMessage
              icone="search_off"
              titulo="Nenhum prato encontrado"
              texto="Tente outro nome ou limpe os filtros para ver o cardápio completo."
              acao={
                <button type="button" className="btn btn--outline" onClick={limparFiltros}>
                  Limpar filtros
                </button>
              }
            />
          ) : (
            <ProductGrid produtos={visiveis} onAdicionar={(p) => adicionarAoCarrinho(p)} />
          )}
        </>
      )}
    
      {/* Rotas filhas (detalhe do produto e carrinho) abrem POR CIMA do cardápio, que continua montado
          por baixo: a busca e o filtro não se perdem ao fechar. */}
      <Outlet context={dados} />
    </>
  );
}
