// Contrato de dados do front-end (espelha os endpoints /api/produtos, /api/clientes, /api/pedidos).

export type Categoria = 'Lanches' | 'Pratos' | 'Porções' | 'Bebidas' | 'Sobremesas';

export interface Produto {
  id: number;
  nome: string;
  descricao: string;
  preco: number; // em reais, ex.: 32.9
  categoria: Categoria;
  imagem: string; // caminho em /public/img
  disponivel: boolean;
  estoque: number;
}

export interface Endereco {
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
}

export interface Cliente {
  id: number;
  nome: string;
  telefone: string;
  email: string;
  endereco: Endereco;
}

export type NovoCliente = Omit<Cliente, 'id'>;

export type StatusPedido = 'RECEBIDO' | 'EM_PREPARO' | 'SAIU_PARA_ENTREGA' | 'ENTREGUE' | 'CANCELADO';

// Cada item guarda o preço da época da compra (RN-007).
export interface ItemPedido {
  produtoId: number;
  nome: string;
  precoUnitario: number;
  quantidade: number;
  subtotal: number;
  observacao?: string;
}

export interface Pedido {
  id: number;
  numero: string;
  clienteId: number;
  clienteNome: string;
  clienteTelefone?: string; // opcional: pedidos antigos não têm
  endereco: Endereco;
  data: string; // ISO 8601
  status: StatusPedido;
  itens: ItemPedido[];
  total: number;
}

export interface NovoPedidoItem {
  produtoId: number;
  quantidade: number;
  observacao?: string;
}

// Linha do carrinho. Guarda uma "foto" do produto (nome, preço, estoque) para mostrar o carrinho sem nova chamada.
// A chave = produto + observação: "X-Rosa sem cebola" e "X-Rosa" são linhas diferentes.
export interface ItemCarrinho {
  chave: string;
  produtoId: number;
  nome: string;
  precoUnitario: number;
  imagem: string;
  estoque: number;
  quantidade: number;
  observacao: string;
}

export interface NovoPedido {
  clienteId: number;
  itens: NovoPedidoItem[];
}
