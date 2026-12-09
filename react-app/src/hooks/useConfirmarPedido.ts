import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../services/http';
import { pedidosService } from '../services/pedidosService';
import { produtosService } from '../services/produtosService';
import { conferirCarrinho } from '../utils/revisao';
import { useCart } from './useCart';
import { useMontado } from './useMontado';
import { useToast } from './useToast';

// Fora do componente de propósito: continua valendo mesmo se a pessoa sair e voltar durante o envio.
let envioEmAndamento = false;

/** Toda a regra de "Confirmar pedido" (RN-005 e RN-006). A tela só mostra o resultado. */
export function useConfirmarPedido(recarregarCatalogo: () => void) {
  const { itens, limpar } = useCart();
  const { mostrar } = useToast();
  const navigate = useNavigate();
  const montado = useMontado();
  const [enviando, setEnviando] = useState(false);
  const [concluido, setConcluido] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function confirmar(clienteId: number) {
    if (envioEmAndamento) return; // clique duplo
    envioEmAndamento = true;
    setEnviando(true);
    setErro(null);
    try {
      // Confere de novo na hora do clique: o cardápio pode ter mudado desde que a tela abriu.
      const catalogo = await produtosService.listar();
      if (conferirCarrinho(itens, catalogo).length > 0) {
        mostrar('Algo mudou no cardápio. Confira os itens destacados.', 'erro');
        recarregarCatalogo();
        return;
      }

      const pedido = await pedidosService.criar({
        clienteId,
        itens: itens.map(({ produtoId, quantidade, observacao }) => ({ produtoId, quantidade, observacao })),
      });

      // Só aqui, com resposta positiva, o carrinho é limpo (RN-005).
      // `concluido` avisa a tela que o carrinho vazio agora é esperado (não é para redirecionar).
      setConcluido(true);
      limpar();
      mostrar('Pedido confirmado!', 'sucesso');
      if (montado.current) navigate(`/pedido/${pedido.id}`, { replace: true });
    } catch (e) {
      // RN-006: não mexemos no carrinho; a pessoa continua na revisão.
      setErro(e instanceof Error ? e.message : 'Não foi possível confirmar o pedido.');
      mostrar('Pedido não confirmado. Seu carrinho foi mantido.', 'erro');
      // Recusa por regra (ex.: estoque): recarrega o catálogo para mostrar o problema no item.
      if (e instanceof ApiError && (e.status === 409 || e.status === 422)) recarregarCatalogo();
    } finally {
      envioEmAndamento = false;
      setEnviando(false);
    }
  }

  return { confirmar, enviando, concluido, erro };
}
