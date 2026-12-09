import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { clientesService } from '../services/clientesService';
import { ApiError } from '../services/http';
import type { Cliente, NovoCliente } from '../types';
import { lerClienteId, salvarClienteId } from '../utils/clienteStorage';
import { ClienteContext, type EstadoCliente } from './ClienteContext';

const naoEncontrado = (e: unknown) => e instanceof ApiError && e.status === 404;

export function ClienteProvider({ children }: { children: ReactNode }) {
  const [idInicial] = useState(lerClienteId);
  const idRef = useRef(idInicial);
  const [estado, setEstado] = useState<EstadoCliente>({ status: idInicial ? 'loading' : 'vazio' });
  const [tentativa, setTentativa] = useState(0);

  // Ao abrir o app (e em "Tentar novamente"), busca os dados do cliente salvo.
  useEffect(() => {
    const id = idRef.current;
    if (!id) return;
    let cancelado = false;
    clientesService
      .buscarPorId(id)
      .then((cliente) => !cancelado && setEstado({ status: 'success', cliente }))
      .catch((e: unknown) => {
        if (cancelado) return;
        if (naoEncontrado(e)) {
          // id antigo que não existe mais: esquece e começa um cadastro novo
          idRef.current = null;
          salvarClienteId(null);
          setEstado({ status: 'vazio' });
          return;
        }
        setEstado({ status: 'error', message: e instanceof Error ? e.message : 'Não foi possível carregar seus dados.' });
      });
    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  const salvar = useCallback(async (dados: NovoCliente): Promise<Cliente> => {
    const id = idRef.current;
    let cliente: Cliente;
    try {
      cliente = id ? await clientesService.atualizar(id, dados) : await clientesService.criar(dados);
    } catch (e) {
      if (!id || !naoEncontrado(e)) throw e;
      cliente = await clientesService.criar(dados);
    }
    idRef.current = cliente.id;
    salvarClienteId(cliente.id);
    setEstado({ status: 'success', cliente });
    return cliente;
  }, []);

  const recarregar = useCallback(() => {
    setEstado({ status: 'loading' });
    setTentativa((n) => n + 1);
  }, []);

  const valor = useMemo(() => ({ estado, salvar, recarregar }), [estado, salvar, recarregar]);

  return <ClienteContext.Provider value={valor}>{children}</ClienteContext.Provider>;
}
