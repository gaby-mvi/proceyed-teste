const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** RN-004: valores sempre em Real, padrão brasileiro. */
export const formatarMoeda = (valor) => moeda.format(valor);

/** Arredonda para centavos: evita 0.1 + 0.2 = 0.30000000000000004 nos totais. */
export const arredondar = (valor) => Math.round(valor * 100) / 100;

/** "Pão" e "pao" devem casar na busca: tira acentos e ignora maiúsculas. */
export const normalizar = (texto) =>
  texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export const plural = (n, singular, pluralTexto) => `${n} ${n === 1 ? singular : pluralTexto}`;
