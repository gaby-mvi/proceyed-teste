const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const dia = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
const hora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** RN-004: valores sempre em Real, padrão brasileiro. */
export const formatarMoeda = (valor: number): string => moeda.format(valor);

/** "01/12/2026 · 17:45". Data inválida não derruba a tela (o Intl lançaria um erro). */
export const formatarDataHora = (iso: string): string => {
  const data = new Date(iso);
  return Number.isNaN(data.getTime()) ? 'Data indisponível' : `${dia.format(data)} · ${hora.format(data)}`;
};

/** Arredonda para centavos: evita 0.1 + 0.2 = 0.30000000000000004 nos totais. */
export const arredondar = (valor: number): number => Math.round(valor * 100) / 100;

/** O pedido guarda "00012"; na tela aparece "PD-00012" (formato do design). */
export const formatarNumeroPedido = (numero: string): string => `PD-${numero}`;
