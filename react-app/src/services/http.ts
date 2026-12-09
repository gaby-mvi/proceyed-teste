import { API_URL, REQUEST_TIMEOUT_MS } from './config';

/** Erro padronizado: a interface só precisa ler `message` (já amigável). */
export class ApiError extends Error {
  status: number; // 0 = sem resposta (rede/timeout)
  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function mensagemPorStatus(status: number): string {
  if (status === 404) return 'Não encontramos o que você procurou.';
  if (status === 400 || status === 422) return 'Alguns dados enviados são inválidos. Confira e tente de novo.';
  if (status >= 500) return 'Nosso servidor está com problemas. Tente novamente em instantes.';
  return 'Não foi possível concluir a ação. Tente novamente.';
}

/** Todas as chamadas HTTP passam por aqui (exigência do teste). */
export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let resposta: Response;
  try {
    resposta = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init.headers },
      signal: controller.signal,
    });
  } catch {
    throw new ApiError('Sem conexão com o servidor. Verifique sua internet e tente novamente.');
  } finally {
    clearTimeout(timer);
  }

  if (!resposta.ok) {
    // Se a API mandar { message }, usamos; senão, texto genérico por status.
    const corpo = (await resposta.json().catch(() => null)) as { message?: string } | null;
    throw new ApiError(corpo?.message ?? mensagemPorStatus(resposta.status), resposta.status);
  }

  try {
    return (await resposta.json()) as T;
  } catch {
    throw new ApiError('A resposta do servidor veio em formato inesperado.', resposta.status);
  }
}

export const http = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
};
