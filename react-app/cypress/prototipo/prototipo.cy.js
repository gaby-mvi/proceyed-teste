// Fotografa as telas exportadas do Stitch. Rodar com: npm run capturas:prototipo
const TELAS = [
  ['card_pio_mobile', 390],
  ['card_pio_desktop', 1280],
  ['detalhe_do_produto_mobile', 390],
  ['detalhe_do_produto_desktop', 1280],
  ['carrinho_mobile', 390],
  ['carrinho_desktop', 1280],
  ['identifica_o_mobile', 390],
  ['identifica_o_desktop', 1280],
  ['revis_o_e_confirma_o_mobile', 390],
  ['revis_o_e_confirma_o_desktop', 1280],
  ['comprovante_mobile', 390],
  ['comprovante_desktop', 1280],
  ['hist_rico_de_pedidos_mobile', 390],
  ['hist_rico_de_pedidos_desktop', 1280],
];

// Os endereços das fotos no export não carregam: usamos as mesmas fotos, salvas no app.
const FOTOS = [
  [/bacon/i, 'x-bacon-crocante'], [/x-rosa/i, 'x-rosa'], [/veggie/i, 'burger-veggie'],
  [/parmegiana/i, 'parmegiana-de-frango'], [/feijoada/i, 'feijoada'], [/salm/i, 'salmao-grelhado'],
  [/batata frita|porção de batata/i, 'batata-frita'], [/onion/i, 'onion-rings'], [/suco/i, 'suco-de-laranja'],
  [/refri/i, 'refri-lata'], [/pudim/i, 'pudim'], [/brownie/i, 'brownie'],
];

function trocarFotos() {
  cy.document().then((doc) => {
    doc.querySelectorAll('img').forEach((img) => {
      const foto = FOTOS.find(([nome]) => nome.test(img.alt));
      if (!foto) return;
      cy.readFile(`public/img/${foto[1]}.jpeg`, 'base64').then((dados) => {
        img.loading = 'eager';
        img.src = `data:image/jpeg;base64,${dados}`;
      });
    });
  });
}

// Na captura da página inteira, barras fixas se repetiriam a cada rolagem.
function soltarBarrasFixas() {
  cy.window().then((win) => {
    win.document.querySelectorAll('body *').forEach((el) => {
      const { position } = win.getComputedStyle(el);
      if (position === 'sticky') el.style.position = 'static';
      if (position !== 'fixed') return;
      const area = el.getBoundingClientRect();
      if (area.height > win.innerHeight / 2) return; // fundo de modal: fica como está
      el.style.position = area.top < 10 ? 'absolute' : 'static';
    });
  });
}

describe('Protótipo', () => {
  TELAS.forEach(([tela, largura]) => {
    it(tela, () => {
      cy.viewport(largura, largura < 500 ? 844 : 720);
      cy.visit(`/${tela}/code.html`);
      cy.document().its('fonts.status').should('eq', 'loaded');
      cy.wait(1500); // estilos e imagens vêm da internet
      trocarFotos();
      soltarBarrasFixas();
      cy.wait(500);
      cy.screenshot(tela, { capture: 'fullPage', overwrite: true });
    });
  });
});
