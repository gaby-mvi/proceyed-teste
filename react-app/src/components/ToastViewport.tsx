import { useToast } from '../hooks/useToast';
import { Icon } from './Icon';

const ICONES = { sucesso: 'check_circle', erro: 'error', info: 'info' } as const;

/** Lista de avisos. Cada um tem ícone + texto (não depende só de cor) e é lido por leitores de tela. */
export function ToastViewport() {
  const { toasts, fechar } = useToast();
  return (
    <ul className="toasts" aria-label="Notificações">
      {toasts.map((t) => (
        <li key={t.id} className={`toast toast--${t.tipo}`} role={t.tipo === 'erro' ? 'alert' : 'status'}>
          <Icon name={ICONES[t.tipo]} />
          <span className="toast__text">{t.mensagem}</span>
          <button type="button" className="toast__close" onClick={() => fechar(t.id)} aria-label="Fechar aviso">
            <Icon name="close" />
          </button>
        </li>
      ))}
    </ul>
  );
}
