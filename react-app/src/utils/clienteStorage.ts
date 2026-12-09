// Guardamos só o id do cliente; os dados vêm do clientesService.
export const CHAVE_CLIENTE = 'rdv:cliente';

/** Vazio, corrompido ou bloqueado = ninguém identificado. */
export function lerClienteId(): number | null {
  try {
    const id = Number(localStorage.getItem(CHAVE_CLIENTE));
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

export function salvarClienteId(id: number | null): void {
  try {
    if (id === null) localStorage.removeItem(CHAVE_CLIENTE);
    else localStorage.setItem(CHAVE_CLIENTE, String(id));
  } catch {
    /* storage bloqueado: o cliente fica só em memória */
  }
}
