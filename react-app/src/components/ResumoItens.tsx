import type { ItemCarrinho } from '../types';
import { subtotalDoItem } from '../utils/cart';
import { formatarMoeda } from '../utils/formatters';

/** Painel "Resumo do pedido" (só no desktop da identificação). */
export function ResumoItens({ itens, total }: { itens: ItemCarrinho[]; total: number }) {
  return (
    <aside className="bloco resumo only-desktop" aria-labelledby="resumo-titulo">
      <h2 id="resumo-titulo" className="bloco__titulo">Resumo do pedido</h2>
      <ul className="linhas">
        {itens.map((i) => (
          <li key={i.chave} className="linha">
            <span className="linha__nome">{i.quantidade}× {i.nome}</span>
            <span className="tabular">{formatarMoeda(subtotalDoItem(i))}</span>
          </li>
        ))}
      </ul>
      <p className="total">
        <span>Total</span>
        <strong className="tabular">{formatarMoeda(total)}</strong>
      </p>
    </aside>
  );
}
