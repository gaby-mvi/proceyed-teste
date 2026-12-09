import type { StatusPedido } from '../types';

export interface InfoStatus {
  rotulo: string; // texto do selo
  icone: string;
  titulo: string; // título da tela do pedido
  texto: string;
}

// Record<StatusPedido, ...>: se surgir um status novo, o TypeScript obriga a preencher aqui.
const STATUS: Record<StatusPedido, InfoStatus> = {
  RECEBIDO: {
    rotulo: 'Recebido',
    icone: 'receipt',
    titulo: 'Pedido confirmado',
    texto: 'Já recebemos seu pedido na cozinha. Previsão de entrega: 35 minutos.',
  },
  EM_PREPARO: {
    rotulo: 'Em preparo',
    icone: 'restaurant',
    titulo: 'Pedido em preparo',
    texto: 'A cozinha está preparando seu pedido.',
  },
  SAIU_PARA_ENTREGA: {
    rotulo: 'Saiu para entrega',
    icone: 'delivery',
    titulo: 'Pedido a caminho',
    texto: 'Seu pedido saiu para entrega.',
  },
  ENTREGUE: {
    rotulo: 'Entregue',
    icone: 'check_circle',
    titulo: 'Pedido entregue',
    texto: 'Este pedido já foi entregue.',
  },
  CANCELADO: {
    rotulo: 'Cancelado',
    icone: 'cancel',
    titulo: 'Pedido cancelado',
    texto: 'Este pedido foi cancelado e não será entregue.',
  },
};

const DESCONHECIDO: InfoStatus = {
  rotulo: 'Status indisponível',
  icone: 'info',
  titulo: 'Seu pedido',
  texto: 'Não conseguimos identificar o status deste pedido.',
};

export const infoStatus = (status: StatusPedido): InfoStatus => STATUS[status] ?? DESCONHECIDO;
