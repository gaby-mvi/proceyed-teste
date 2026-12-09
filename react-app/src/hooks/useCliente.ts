import { useContext } from 'react';
import { ClienteContext } from '../context/ClienteContext';

export function useCliente() {
  const ctx = useContext(ClienteContext);
  if (!ctx) throw new Error('useCliente precisa estar dentro de <ClienteProvider>.');
  return ctx;
}
