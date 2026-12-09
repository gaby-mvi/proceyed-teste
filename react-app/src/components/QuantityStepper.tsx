import { Icon } from './Icon';

interface QuantityStepperProps {
  valor: number;
  min?: number;
  max: number;
  onChange: (novo: number) => void;
  rotulo: string;
}

/** Botões − e +. Nunca deixa passar de [min, max], então não gera quantidade inválida (RN-001). */
export function QuantityStepper({ valor, min = 1, max, onChange, rotulo }: QuantityStepperProps) {
  return (
    <div className="stepper" role="group" aria-label={rotulo}>
      <button type="button" aria-label="Diminuir quantidade" disabled={valor <= min} onClick={() => onChange(valor - 1)}>
        <Icon name="remove" />
      </button>
      <span className="stepper__value tabular" aria-live="polite">{valor}</span>
      <button type="button" aria-label="Aumentar quantidade" disabled={valor >= max} onClick={() => onChange(valor + 1)}>
        <Icon name="add" />
      </button>
    </div>
  );
}
