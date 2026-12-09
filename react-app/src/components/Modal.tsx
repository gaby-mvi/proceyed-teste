import { useEffect, useRef, type ReactNode } from 'react';

interface ModalProps {
  titleId: string;
  onClose: () => void;
  /** sheet = folha que sobe (detalhe); drawer = gaveta/tela cheia (carrinho) */
  variante: 'sheet' | 'drawer';
  children: ReactNode;
}

const FOCAVEIS = 'a[href], button:not(:disabled), textarea, input, select, [tabindex]:not([tabindex="-1"])';

/**
 * Diálogo acessível: Esc fecha, clique no fundo fecha, o foco entra no painel e fica preso nele,
 * a página de trás não rola e, ao fechar, o foco volta para quem abriu.
 */
export function Modal({ titleId, onClose, variante, children }: ModalProps) {
  const painel = useRef<HTMLDivElement>(null);
  const fechar = useRef(onClose);

  useEffect(() => {
    fechar.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const caixa = painel.current;
    if (!caixa) return;
    const quemAbriu = document.activeElement as HTMLElement | null;
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    caixa.focus();

    // Se o elemento focado sumir (item removido) ou for desabilitado (− no mínimo),
    // o navegador joga o foco no <body>. Aqui ele volta para o painel.
    const vigia = new MutationObserver(() => {
      const atual = document.activeElement;
      if (!atual || !caixa.contains(atual) || atual.matches(':disabled')) caixa.focus();
    });
    vigia.observe(caixa, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled'] });

    // No document (e não no painel): Esc e Tab funcionam mesmo se o foco tiver escapado.
    function aoTeclar(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        fechar.current();
        return;
      }
      if (e.key !== 'Tab' || !caixa) return;
      // "Prende" o Tab dentro do painel: do último volta ao primeiro (e vice-versa com Shift).
      const lista = Array.from(caixa.querySelectorAll<HTMLElement>(FOCAVEIS));
      if (lista.length === 0) return;
      const primeiro = lista[0];
      const ultimo = lista[lista.length - 1];
      const atual = document.activeElement;
      const fora = !caixa.contains(atual);
      if (e.shiftKey && (fora || atual === primeiro || atual === caixa)) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && (fora || atual === ultimo)) {
        e.preventDefault();
        primeiro.focus();
      }
    }
    document.addEventListener('keydown', aoTeclar);

    return () => {
      vigia.disconnect();
      document.removeEventListener('keydown', aoTeclar);
      document.body.style.overflow = overflowAnterior;
      // Devolve o foco a quem abriu. Se ele saiu da tela (barra do celular), usa a reserva.
      const alvo =
        quemAbriu && quemAbriu !== document.body && quemAbriu.isConnected
          ? quemAbriu
          : document.querySelector<HTMLElement>('[data-foco-reserva]');
      alvo?.focus();
    };
  }, []);

  return (
    <div className={`modal modal--${variante}`}>
      <div className="modal__scrim" aria-hidden="true" onClick={onClose} />
      <div
        ref={painel}
        className="modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        {children}
      </div>
    </div>
  );
}
