import { Icon } from './Icon';

export function AvisoPagamento({ className = '' }: { className?: string }) {
  return (
    <div className={`pagamento ${className}`}>
      <Icon name="payments" />
      <p>
        <strong>Pagamento na entrega</strong>
        <span>Você paga ao receber, no cartão, Pix ou dinheiro.</span>
      </p>
    </div>
  );
}
