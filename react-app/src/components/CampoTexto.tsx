import type { InputHTMLAttributes } from 'react';
import { Icon } from './Icon';

interface CampoTextoProps extends InputHTMLAttributes<HTMLInputElement> {
  name: string;
  label: string;
  erro?: string;
}

/** Label + input + mensagem de erro ligada ao campo (aria-invalid / aria-describedby). */
export function CampoTexto({ name, label, erro, ...input }: CampoTextoProps) {
  const id = `campo-${name}`;
  const idErro = `${id}-erro`;

  return (
    <div className="field">
      <label htmlFor={id} className="field__label">{label}</label>
      <input
        {...input}
        id={id}
        name={name}
        className="input"
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? idErro : undefined}
      />
      {erro && (
        // Ícone + texto: o erro não depende só da cor da borda.
        <p id={idErro} className="field__erro">
          <Icon name="error" />
          {erro}
        </p>
      )}
    </div>
  );
}
