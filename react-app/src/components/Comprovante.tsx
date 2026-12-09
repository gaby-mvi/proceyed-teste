import type { Pedido } from '../types';
import { formatarDataHora, formatarMoeda, formatarNumeroPedido } from '../utils/formatters';
import { infoStatus } from '../utils/statusPedido';

/**
 * Corpo do comprovante (RF-08), o mesmo na tela e no papel. Usa só o que foi gravado no pedido:
 * nada é buscado no cardápio ou no cadastro, e nada é recalculado (RN-007).
 */
export function Comprovante({ pedido }: { pedido: Pedido }) {
  const { endereco } = pedido;
  const cancelado = pedido.status === 'CANCELADO';

  return (
    <article className="bloco comprovante" aria-label="Comprovante do pedido">
      {/* Só no papel: na tela, o cabeçalho do app já mostra marca e status. */}
      <div className="comprovante__impresso only-print">
        <p className="comprovante__marca">Rosa dos Ventos</p>
        <p>Comida caseira e lanches · Comprovante do pedido</p>
        <p><strong>Status: {infoStatus(pedido.status).rotulo}</strong></p>
      </div>

      <dl className="comprovante__dados">
        <div>
          <dt>Número do pedido</dt>
          <dd className="comprovante__numero tabular">{formatarNumeroPedido(pedido.numero)}</dd>
        </div>
        <div>
          <dt>Data e hora</dt>
          <dd className="tabular">
            <time dateTime={pedido.data}>{formatarDataHora(pedido.data)}</time>
          </dd>
        </div>
        <div className="comprovante__entrega">
          <dt>Cliente e entrega</dt>
          <dd>
            <strong>{pedido.clienteNome}</strong>
            {pedido.clienteTelefone && ` · ${pedido.clienteTelefone}`}
          </dd>
          <dd>
            {endereco.logradouro}, {endereco.numero}
            {endereco.complemento && ` — ${endereco.complemento}`}
          </dd>
          <dd>{endereco.bairro}, {endereco.cidade}</dd>
        </div>
      </dl>

      <table className="comprovante__itens">
        <caption className="sr-only">Itens do pedido</caption>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">Valor</th>
          </tr>
        </thead>
        <tbody>
          {pedido.itens.map((item, indice) => (
            // O mesmo produto pode repetir (observações diferentes); a lista não muda, então o índice serve.
            <tr key={`${item.produtoId}-${indice}`}>
              <td>
                <span>{item.quantidade}× {item.nome}</span>
                <span className="linha__obs tabular">{formatarMoeda(item.precoUnitario)} cada</span>
                {item.observacao && <span className="linha__obs">Observação: {item.observacao}</span>}
              </td>
              <td className="tabular">{formatarMoeda(item.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className="total">
        <span>{cancelado ? 'Total' : 'Total (pagamento na entrega)'}</span>
        <strong className="tabular">{formatarMoeda(pedido.total)}</strong>
      </p>

      {!cancelado && <p className="comprovante__pagamento only-print">Pagamento na entrega (cartão, Pix ou dinheiro).</p>}
    </article>
  );
}
