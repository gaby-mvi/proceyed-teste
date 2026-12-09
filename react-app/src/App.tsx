import { Outlet, Route, Routes } from 'react-router-dom';
import { CartBar } from './components/CartBar';
import { CartPanel } from './components/CartPanel';
import { Header } from './components/Header';
import { ProductDetail } from './components/ProductDetail';
import { StateMessage } from './components/StateMessage';
import { CartProvider } from './context/CartProvider';
import { ClienteProvider } from './context/ClienteProvider';
import { ToastProvider } from './context/ToastProvider';
import { useCart } from './hooks/useCart';
import { IdentificacaoPage } from './pages/IdentificacaoPage';
import { MenuPage } from './pages/MenuPage';
import { PedidoPage } from './pages/PedidoPage';
import { PedidosPage } from './pages/PedidosPage';
import { RevisaoPage } from './pages/RevisaoPage';

/** Moldura da loja (cabeçalho com carrinho + barra do celular). As etapas do pedido têm cabeçalho próprio. */
function LayoutLoja() {
  const { totalItens } = useCart();
  return (
    <>
      <Header />
      <main id="conteudo" className={`page ${totalItens > 0 ? 'page--com-barra' : ''}`}>
        <Outlet />
      </main>
      <CartBar />
    </>
  );
}

// Provedores: ficam acima de tudo, então qualquer tela pode usar useToast(), useCart() e useCliente().
export default function App() {
  return (
    <ToastProvider>
      <CartProvider>
        <ClienteProvider>
          <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
          <Routes>
            <Route element={<LayoutLoja />}>
              <Route path="/" element={<MenuPage />}>
                <Route path="produto/:id" element={<ProductDetail />} />
                <Route path="carrinho" element={<CartPanel />} />
              </Route>
              <Route
                path="*"
                element={<StateMessage icone="explore_off" titulo="Página não encontrada" texto="Esse endereço não existe. Volte ao cardápio." />}
              />
            </Route>
            <Route path="identificacao" element={<IdentificacaoPage />} />
            <Route path="revisao" element={<RevisaoPage />} />
            <Route path="pedido/:id" element={<PedidoPage />} />
            <Route path="pedidos" element={<PedidosPage />} />
          </Routes>
        </ClienteProvider>
      </CartProvider>
    </ToastProvider>
  );
}
