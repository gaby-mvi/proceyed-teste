// Gera as imagens do README em docs/telas. Rodar com: npm run capturas
const TELAS = { celular: [390, 844], desktop: [1280, 720] };

const foto = (nome) => {
  cy.get('.toast', { timeout: 8000 }).should('not.exist'); // espera os avisos sumirem
  cy.document().its('fonts.status').should('eq', 'loaded');
  cy.wait(600); // espera as animações de entrada terminarem antes da foto
  cy.screenshot(nome, { capture: 'viewport', overwrite: true });
};

Object.entries(TELAS).forEach(([tela, [largura, altura]]) => {
  describe(`Capturas ${tela}`, () => {
    beforeEach(() => cy.viewport(largura, altura));

    it('jornada do cliente', () => {
      cy.visit('/');
      cy.contains('12 pratos');
      foto(`${tela}-1-cardapio`);

      cy.contains('a', 'X-Rosa').click();
      foto(`${tela}-2-detalhe`);
      cy.get('[role="dialog"]').contains('button', 'Adicionar ao carrinho').click();

      cy.get('[aria-label^="Abrir carrinho"]').click();
      foto(`${tela}-3-carrinho`);
      cy.contains('button', 'Continuar').click();

      const dados = {
        nome: 'Mariana Souza', telefone: '11987654321', email: 'mariana@email.com',
        logradouro: 'Rua das Acácias', numero: '142', bairro: 'Vila Madalena', cidade: 'São Paulo',
      };
      Object.entries(dados).forEach(([campo, valor]) => cy.get(`#campo-${campo}`).type(valor));
      foto(`${tela}-4-identificacao`);
      cy.contains('button', 'Salvar e continuar').click();

      cy.contains('button', 'Confirmar pedido').should('be.enabled');
      foto(`${tela}-5-revisao`);
      cy.contains('button', 'Confirmar pedido').click();

      cy.contains('h1', 'Pedido confirmado');
      foto(`${tela}-6-comprovante`);
      cy.contains('a', 'Ver meus pedidos').click();
      cy.contains('PD-00001');
      foto(`${tela}-7-historico`);
    });

    it('cardápio HTML', () => {
      cy.visit('http://localhost:5500/');
      cy.contains('#contagem', '12 pratos');
      foto(`${tela}-8-cardapio-html`);
    });
  });
});
