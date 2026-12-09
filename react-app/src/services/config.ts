// Único lugar que lê variáveis de ambiente (nada de segredo no código).
export const API_MODE: 'mock' | 'real' = import.meta.env.VITE_API_MODE === 'real' ? 'real' : 'mock';
export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
export const MOCK_LATENCY_MS = 600; // simula rede para o loading aparecer
export const REQUEST_TIMEOUT_MS = 10_000;
