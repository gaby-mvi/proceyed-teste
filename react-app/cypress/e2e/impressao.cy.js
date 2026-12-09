// Comprovante no "papel": liga o CSS de @media print (só em Chrome, Edge ou Electron).
const midia = (media) =>
  Cypress.automation('remote:debugger:protocol', {
    command: 'Emulation.setEmulatedMedia',
    params: { media },
  });

const endereco = { logradouro: 'Rua das Acácias', numero: '142', bairro: 'Vila Madalena', cidade: 'São Paulo' };

// pedido pronto gravado direto no mock: o teste do fluxo já cobre como ele é criado
const pedido = {
  id: 1,
  numero: '00001',
  clienteId: 1,
  clienteNome: 'Mariana Souza',
  clienteTelefone: '(11) 98765-4321',
  endereco,
  data: '2026-12-08T20:00:00.000Z',
  status: 'RECEBIDO',
  itens: [{ produtoId: 1, nome: 'X-Rosa', precoUnitario: 32.9, quantidade: 2, subtotal: 65.8 }],
  total: 65.8,
};

describe('Comprovante impresso', () => {
  afterEach(() => cy.then(() => midia('')));

  it('mostra os dados do pedido e esconde botões e cabeçalho', () => {
    cy.visit('/pedido/1', {
      onBeforeLoad: (win) => win.localStorage.setItem('rdv:pedidos', JSON.stringify([pedido])),
    });
    cy.contains('h1', 'Pedido confirmado');
    cy.get('.comprovante__impresso').should('not.be.visible');

    cy.then(() => midia('print'));

    cy.get('.header').should('not.be.visible');
    cy.get('.acoes').should('not.be.visible');
    cy.get('.confirmacao').should('not.be.visible');

    cy.get('.comprovante__impresso').should('be.visible').and('contain', 'Status: Recebido');
    cy.contains('PD-00001').should('be.visible');
    cy.contains('Mariana Souza').should('be.visible');
    cy.contains('2× X-Rosa').should('be.visible');
    cy.contains('R$ 65,80').should('be.visible');
    cy.contains('Pagamento na entrega (cartão, Pix ou dinheiro).').should('be.visible');

    // foto para conferir o visual: cypress/screenshots
    cy.screenshot('comprovante-impresso');
  });
});
