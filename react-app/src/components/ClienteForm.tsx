import { useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCliente } from '../hooks/useCliente';
import { useMontado } from '../hooks/useMontado';
import type { Cliente } from '../types';
import {
  ORDEM_CAMPOS,
  mascararTelefone,
  paraFormulario,
  paraNovoCliente,
  validarCliente,
  type Campo,
} from '../utils/validacao';
import { CampoTexto } from './CampoTexto';
import { Icon } from './Icon';

type Definicao = InputHTMLAttributes<HTMLInputElement> & { label: string };

// Os campos descritos como dados: para mudar um texto ou atributo, mexa só aqui.
const CAMPOS: Record<Campo, Definicao> = {
  nome: { label: 'Nome completo', type: 'text', autoComplete: 'name', placeholder: 'Ex.: Mariana Souza', required: true },
  telefone: { label: 'Telefone (WhatsApp)', type: 'tel', inputMode: 'numeric', autoComplete: 'tel-national', placeholder: '(11) 99999-9999', required: true },
  email: { label: 'E-mail', type: 'email', inputMode: 'email', autoComplete: 'email', placeholder: 'Ex.: mariana.souza@email.com', required: true },
  logradouro: { label: 'Rua', autoComplete: 'street-address', placeholder: 'Ex.: Rua das Acácias', required: true },
  numero: { label: 'Número', inputMode: 'numeric', placeholder: 'Ex.: 142', required: true },
  complemento: { label: 'Complemento', autoComplete: 'address-line2', placeholder: 'Opcional' },
  bairro: { label: 'Bairro', autoComplete: 'address-level3', placeholder: 'Ex.: Vila Madalena', required: true },
  cidade: { label: 'Cidade', autoComplete: 'address-level2', placeholder: 'Ex.: São Paulo', required: true },
};

export function ClienteForm({ inicial }: { inicial: Cliente | null }) {
  const { salvar } = useCliente();
  const navigate = useNavigate();
  const montado = useMontado();
  const [valores, setValores] = useState(() => paraFormulario(inicial));
  const [tocados, setTocados] = useState<Partial<Record<Campo, boolean>>>({});
  const [tentouEnviar, setTentouEnviar] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);

  // Calculado a cada render (não é estado): a mensagem some assim que o valor fica válido.
  const erros = validarCliente(valores);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTentouEnviar(true);

    const primeiroComErro = ORDEM_CAMPOS.find((c) => erros[c]);
    if (primeiroComErro) {
      (e.currentTarget.elements.namedItem(primeiroComErro) as HTMLInputElement).focus();
      return;
    }

    setSalvando(true);
    setErroEnvio(null);
    try {
      await salvar(paraNovoCliente(valores));
      if (montado.current) navigate('/revisao');
    } catch (erro) {
      setErroEnvio(erro instanceof Error ? erro.message : 'Não foi possível salvar seus dados.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    // noValidate: usamos nossas mensagens no lugar dos balões do navegador.
    <form className="form" noValidate onSubmit={enviar}>
      <fieldset className="form__campos" disabled={salvando}>
        <legend className="sr-only">Dados do cliente e endereço de entrega</legend>
        {ORDEM_CAMPOS.map((campo) => (
          <CampoTexto
            key={campo}
            {...CAMPOS[campo]}
            name={campo}
            value={valores[campo]}
            erro={tocados[campo] || tentouEnviar ? erros[campo] : undefined}
            onChange={(e) => {
              const texto = e.target.value;
              setValores((v) => ({ ...v, [campo]: campo === 'telefone' ? mascararTelefone(texto) : texto }));
            }}
            onBlur={() => setTocados((t) => ({ ...t, [campo]: true }))}
          />
        ))}
      </fieldset>

      {erroEnvio && (
        <p className="notice notice--warn" role="alert">
          <Icon name="error" /> {erroEnvio} Seus dados continuam preenchidos.
        </p>
      )}

      {/* preventDefault no mousedown: evita que o erro do campo em foco empurre o botão no meio do clique */}
      <button
        type="submit"
        className="btn btn--primary form__enviar"
        disabled={salvando}
        aria-busy={salvando}
        onMouseDown={(e) => e.preventDefault()}
      >
        {salvando ? 'Salvando…' : erroEnvio ? 'Tentar novamente' : 'Salvar e continuar'}
      </button>
    </form>
  );
}
