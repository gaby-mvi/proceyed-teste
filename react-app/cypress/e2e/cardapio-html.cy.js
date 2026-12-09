// Página independente (menu-html-js). Ela roda em outra porta: o `npm run e2e` sobe as duas.
const URL = 'http://localhost:5500/';
const carrinho = () => cy.get('#carrinho');
const adicionar = (prato) => cy.get(`[aria-label="Adicionar ${prato} ao carrinho"]`).click();

describe('Cardápio HTML, CSS e JS', () => {
  it('busca sem acento, filtra e limpa os filtros', () => {
    cy.visit(URL);
    cy.contains('#contagem', '12 pratos');
    cy.get('#busca').type('salmao');
    cy.contains('#contagem', '1 prato');
    cy.contains('.card', 'Salmão Grelhado').contains('button', 'Indisponível').should('be.disabled');
    cy.get('#busca').clear().type('pizza');
    cy.contains('Nenhum prato encontrado');
    cy.contains('button', 'Limpar filtros').click();
    cy.contains('#categorias button', 'Bebidas').click();
    cy.contains('#contagem', '2 pratos');
  });

  it('carrinho: soma, mantém ao recarregar, remove e esvazia', () => {
    cy.visit(URL);
    adicionar('X-Rosa');
    adicionar('X-Rosa');
    adicionar('Suco de Laranja');
    cy.contains('#barra-resumo', '3 itens');

    cy.reload();
    cy.contains('button', 'Ver carrinho').click();
    carrinho().contains('R$ 75,80');
    carrinho().find('[aria-label="Diminuir quantidade de X-Rosa"]').click();
    carrinho().contains('R$ 42,90');
    carrinho().find('[aria-label="Remover Suco de Laranja do carrinho"]').click();
    carrinho().contains('Total (1 item)');
    carrinho().contains('button', 'Limpar carrinho').click();
    carrinho().contains('Seu carrinho está vazio');
  });

  it('mostra erro quando o JSON não carrega', () => {
    cy.visit(`${URL}?falha`);
    cy.contains('Não deu para carregar o cardápio');
    cy.contains('button', 'Tentar novamente').should('be.visible');
  });

  it('mostra o estado de cardápio vazio', () => {
    cy.visit(`${URL}?vazio`);
    cy.contains('Cardápio vazio por enquanto');
  });
});
