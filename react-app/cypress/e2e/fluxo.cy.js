// Teste de ponta a ponta no modo mock. O Cypress limpa o localStorage antes de cada `it`.

const dialogo = () => cy.get('[role="dialog"]');
const campo = (nome) => cy.get(`#campo-${nome}`);
const clicar = (texto) => cy.contains('button, a', texto).click();
const adicionar = (prato) => cy.get(`[aria-label="Adicionar ${prato} ao carrinho"]`).click();

function preencherCadastro() {
  campo('nome').type('Mariana Souza');
  campo('telefone').type('11987654321').should('have.value', '(11) 98765-4321');
  campo('email').type('mariana@email.com');
  campo('logradouro').type('Rua das Acácias');
  campo('numero').type('142');
  campo('bairro').type('Vila Madalena');
  campo('cidade').type('São Paulo');
  clicar('Salvar e continuar');
}

describe('Cardápio', () => {
  beforeEach(() => cy.visit('/'));

  it('busca, filtra e trata busca sem resultado', () => {
    cy.contains('12 pratos');
    cy.get('input[type="search"]').type('feijoada');
    cy.contains('1 prato');
    cy.get('input[type="search"]').clear().type('pizza');
    cy.contains('Nenhum prato encontrado');
    clicar('Limpar filtros');
    clicar('Bebidas');
    cy.contains('2 pratos');
  });

  it('não deixa adicionar prato indisponível', () => {
    cy.get('[aria-label="Salmão Grelhado está indisponível"]').should('be.disabled');
  });
});

describe('Carrinho', () => {
  it('muda quantidade, mantém ao recarregar e remove', () => {
    cy.visit('/');
    adicionar('X-Rosa');
    cy.contains('a', 'Ver carrinho').click();
    dialogo().find('[aria-label="Aumentar quantidade"]').click();
    dialogo().contains('R$ 65,80');

    cy.reload();
    dialogo().contains('2 itens selecionados');

    dialogo().find('[aria-label="Remover X-Rosa"]').click();
    dialogo().contains('Seu carrinho está vazio');
  });
});

describe('Pedido completo', () => {
  it('do cardápio ao comprovante e histórico', () => {
    cy.visit('/');

    // detalhe do prato, com observação e 2 unidades
    cy.contains('a', 'X-Rosa').click();
    dialogo().find('textarea').type('sem alface');
    dialogo().find('[aria-label="Aumentar quantidade"]').click();
    dialogo().contains('button', 'Adicionar ao carrinho').click();

    adicionar('Suco de Laranja');
    cy.contains('a', 'Ver carrinho').click();
    dialogo().contains('R$ 75,80');
    dialogo().contains('button', 'Continuar').click();

    // enviar vazio mostra os erros e foca o primeiro campo
    clicar('Salvar e continuar');
    cy.contains('Informe seu nome completo');
    cy.contains('Informe seu e-mail');
    campo('nome').should('have.focus');
    preencherCadastro();

    // revisão
    cy.location('pathname').should('eq', '/revisao');
    cy.contains('Mariana Souza');
    cy.contains('2× X-Rosa');
    clicar('Confirmar pedido');

    // comprovante
    cy.location('pathname').should('eq', '/pedido/1');
    cy.contains('h1', 'Pedido confirmado');
    cy.contains('PD-00001');
    cy.contains('R$ 75,80');
    cy.contains('Observação: sem alface');

    // impressão: troca o window.print por um espião para a janela não abrir
    cy.window().then((win) => cy.stub(win, 'print').as('imprimir'));
    clicar('Imprimir comprovante');
    cy.get('@imprimir').should('have.been.calledOnce');

    // histórico, e o carrinho ficou vazio
    clicar('Ver meus pedidos');
    cy.contains('PD-00001');
    cy.contains('3 itens');
    cy.visit('/carrinho');
    dialogo().contains('Seu carrinho está vazio');
  });

  it('mantém o carrinho se o servidor falhar e permite tentar de novo', () => {
    cy.visit('/');
    adicionar('X-Rosa');
    cy.contains('a', 'Ver carrinho').click();
    dialogo().contains('button', 'Continuar').click();
    preencherCadastro();

    cy.contains('button', 'Confirmar pedido').should('be.enabled');
    cy.window().then((win) => win.localStorage.setItem('rdv:mock:falha', '1'));
    clicar('Confirmar pedido');
    cy.contains('Seu carrinho foi mantido');
    cy.contains('1× X-Rosa');

    cy.window().then((win) => win.localStorage.removeItem('rdv:mock:falha'));
    clicar('Tentar novamente');
    cy.contains('h1', 'Pedido confirmado');
  });
});
