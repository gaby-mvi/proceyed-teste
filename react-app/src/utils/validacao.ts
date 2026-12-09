import type { Cliente, NovoCliente } from '../types';

/** O formulário usa um objeto "plano"; o contrato da API tem o endereço aninhado. */
export interface CamposCliente {
  nome: string;
  telefone: string;
  email: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
}

export type Campo = keyof CamposCliente;
export type ErrosCliente = Partial<Record<Campo, string>>;

/** Mesma ordem da tela: usada para focar o PRIMEIRO campo com erro. */
export const ORDEM_CAMPOS: Campo[] = [
  'nome', 'telefone', 'email', 'logradouro', 'numero', 'complemento', 'bairro', 'cidade',
];

/** Deixa só dígitos e aplica (11) 98765-4321 enquanto a pessoa digita ou cola. */
export function mascararTelefone(texto: string): string {
  let d = texto.replace(/\D/g, '');
  if (d.length === 13 && d.startsWith('55')) d = d.slice(2); // colou com +55
  d = d.slice(0, 11);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Função pura: recebe os valores e devolve só os campos com problema. */
export function validarCliente(c: CamposCliente): ErrosCliente {
  const erros: ErrosCliente = {};
  const nome = c.nome.trim();
  const telefone = c.telefone.replace(/\D/g, '');
  const email = c.email.trim();

  if (!nome) erros.nome = 'Informe seu nome completo';
  else if (nome.split(/\s+/).length < 2) erros.nome = 'Informe nome e sobrenome';

  if (!telefone) erros.telefone = 'Informe seu telefone com DDD';
  // DDD (dois dígitos de 1 a 9) + celular começando em 9 + 8 dígitos
  else if (!/^[1-9]{2}9\d{8}$/.test(telefone)) erros.telefone = 'Digite o DDD e os 9 dígitos do celular';

  if (!email) erros.email = 'Informe seu e-mail';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    erros.email = 'Informe um e-mail completo para receber o comprovante';
  }

  if (!c.logradouro.trim()) erros.logradouro = 'Informe o nome da rua';
  if (!c.numero.trim()) erros.numero = 'Informe o número do endereço';
  if (!c.bairro.trim()) erros.bairro = 'Informe o bairro';
  if (!c.cidade.trim()) erros.cidade = 'Informe a cidade';

  return erros;
}

/** Cliente salvo → valores do formulário (ou tudo vazio para cadastro novo). */
export function paraFormulario(cliente: Cliente | null): CamposCliente {
  return {
    nome: cliente?.nome ?? '',
    telefone: mascararTelefone(cliente?.telefone ?? ''),
    email: cliente?.email ?? '',
    logradouro: cliente?.endereco.logradouro ?? '',
    numero: cliente?.endereco.numero ?? '',
    complemento: cliente?.endereco.complemento ?? '',
    bairro: cliente?.endereco.bairro ?? '',
    cidade: cliente?.endereco.cidade ?? '',
  };
}

/** Valores do formulário → corpo do POST/PUT (sem espaços sobrando). */
export function paraNovoCliente(c: CamposCliente): NovoCliente {
  const complemento = c.complemento.trim();
  return {
    nome: c.nome.trim(),
    telefone: c.telefone,
    email: c.email.trim(),
    endereco: {
      logradouro: c.logradouro.trim(),
      numero: c.numero.trim(),
      ...(complemento ? { complemento } : {}),
      bairro: c.bairro.trim(),
      cidade: c.cidade.trim(),
    },
  };
}
