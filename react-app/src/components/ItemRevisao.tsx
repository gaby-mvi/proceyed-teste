import type { ItemCarrinho } from '../types';
import { subtotalDoItem } from '../utils/cart';
import { formatarMoeda } from '../utils/formatters';
import type { ProblemaItem } from '../utils/revisao';
import { Icon } from './Icon';

interface ItemRevisaoProps {
  item: ItemCarrinho;
  problema?: ProblemaItem;
  bloqueado: boolean;
  onAjustar: (problema: ProblemaItem) => void;
  onRemover: (problema: ProblemaItem) => void;
}

/** Linha da revisão; se houver problema, mostra qual é e o que dá para fazer (RN-002). */
export function ItemRevisao({ item, problema, bloqueado, onAjustar, onRemover }: ItemRevisaoProps) {
  return (
    <li className={`revisao__item ${problema ? 'revisao__item--problema' : ''}`}>
      <div className="linha">
        <div className="linha__nome">
          <span>{item.quantidade}× {item.nome}</span>
          {item.observacao && (
            <>
              <span className="linha__obs linha__obs--curta only-mobile">{item.observacao}</span>
              <span className="linha__obs only-desktop">Observação: {item.observacao}</span>
            </>
          )}
        </div>
        <span className="tabular">{formatarMoeda(subtotalDoItem(item))}</span>
      </div>

      {problema && (
        <div className="problema" role="alert">
          <p className="problema__texto">
            <Icon name="error" />
            {problema.mensagem}
          </p>
          <div className="problema__acoes">
            {problema.saldo > 0 && (
              <button type="button" className="btn btn--outline" disabled={bloqueado} onClick={() => onAjustar(problema)}>
                {problema.tipo === 'estoque' ? `Ajustar para ${problema.saldo}` : 'Atualizar preço'}
              </button>
            )}
            <button type="button" className="btn btn--ghost" disabled={bloqueado} onClick={() => onRemover(problema)}>
              <Icon name="delete" />
              Remover item
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
