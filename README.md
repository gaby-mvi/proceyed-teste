# Rosa dos Ventos — Teste Técnico Front-End (Proceyed)

Aplicação de delivery de um restaurante de comida caseira e lanches, mobile-first, e um cardápio independente em HTML, CSS e JavaScript.

| Pasta | Conteúdo |
|---|---|
| `react-app/` | Jornada do cliente: cardápio, carrinho, identificação, confirmação, histórico e comprovante |
| `menu-html-js/` | Cardápio dinâmico sem framework |
| `docs/telas/` | Capturas de tela |

## Tecnologias

- React 19, TypeScript 6, Vite 8 e React Router 7
- Context API e hooks para carrinho, cliente e avisos
- CSS puro com variáveis (tokens), Flexbox e Grid
- Ícones Lucide; fontes Fraunces e Source Sans 3
- ESLint e Cypress (testes de ponta a ponta)

## Pré-requisitos

- Node.js 20.19 ou superior (ou 22.12+) e npm

## Como rodar o app React

```bash
cd react-app
npm install
cp .env.example .env
npm run dev
```

Abra http://localhost:5173.

## Como rodar o cardápio HTML

A página usa módulos e `fetch`, então precisa de um servidor local. Depois do `npm install` acima:

```bash
cd react-app
npm run serve:html
```

Abra http://localhost:5500. Para ver os estados especiais, use `?falha` ou `?vazio` no fim do endereço.

## Comandos (em `react-app/`)

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | checagem de tipos e build de produção |
| `npm run lint` | ESLint |
| `npm run e2e` | sobe o app e o cardápio HTML e roda os testes |
| `npm run e2e:ver` | o mesmo, com a janela do Cypress |
| `npm run capturas` | gera as imagens deste README |

Antes de `e2e` ou `capturas`, feche outros servidores nas portas 5173 e 5500.

## Modo mock e API real

Configurado no `.env`:

| Variável | Valores | Padrão |
|---|---|---|
| `VITE_API_MODE` | `mock` ou `real` | `mock` |
| `VITE_API_URL` | endereço da API | `http://localhost:8080` |

**A entrega usa o modo mock**: os produtos vêm de `src/data/produtos.json` e clientes e pedidos ficam no `localStorage`. O mock faz o papel da API e revalida estoque e preço ao criar o pedido.

Endpoints usados no modo `real`:

- `GET /api/produtos` e `GET /api/produtos/{id}`
- `GET /api/clientes/{id}`, `POST /api/clientes` e `PUT /api/clientes/{id}`
- `GET /api/pedidos`, `GET /api/pedidos/{id}` e `POST /api/pedidos`

Para demonstrar situações no mock, use o console do navegador:

```js
localStorage.setItem('rdv:mock:falha', '1')      // todas as chamadas falham
localStorage.removeItem('rdv:mock:falha')        // volta ao normal
localStorage.setItem('rdv:mock:cancelado', '1')  // mostra o pedido 1 como cancelado
```

## Protótipo

Telas do design criado no Stitch e atualizado por mim, usadas como referência para a aplicação. Alguns detalhes da interface final são diferentes.

<details>
<summary>Ver as telas do protótipo</summary>

| Tela | Celular | Desktop |
|---|---|---|
| Cardápio | <img src="docs/prototipo/prototipo.cy.js/card_pio_mobile.png" width="200" alt="Protótipo: Cardápio no celular"> | <img src="docs/prototipo/prototipo.cy.js/card_pio_desktop.png" width="420" alt="Protótipo: Cardápio no desktop"> |
| Detalhe | <img src="docs/prototipo/prototipo.cy.js/detalhe_do_produto_mobile.png" width="200" alt="Protótipo: Detalhe no celular"> | <img src="docs/prototipo/prototipo.cy.js/detalhe_do_produto_desktop.png" width="420" alt="Protótipo: Detalhe no desktop"> |
| Carrinho | <img src="docs/prototipo/prototipo.cy.js/carrinho_mobile.png" width="200" alt="Protótipo: Carrinho no celular"> | <img src="docs/prototipo/prototipo.cy.js/carrinho_desktop.png" width="420" alt="Protótipo: Carrinho no desktop"> |
| Identificação | <img src="docs/prototipo/prototipo.cy.js/identifica_o_mobile.png" width="200" alt="Protótipo: Identificação no celular"> | <img src="docs/prototipo/prototipo.cy.js/identifica_o_desktop.png" width="420" alt="Protótipo: Identificação no desktop"> |
| Revisão | <img src="docs/prototipo/prototipo.cy.js/revis_o_e_confirma_o_mobile.png" width="200" alt="Protótipo: Revisão no celular"> | <img src="docs/prototipo/prototipo.cy.js/revis_o_e_confirma_o_desktop.png" width="420" alt="Protótipo: Revisão no desktop"> |
| Comprovante | <img src="docs/prototipo/prototipo.cy.js/comprovante_mobile.png" width="200" alt="Protótipo: Comprovante no celular"> | <img src="docs/prototipo/prototipo.cy.js/comprovante_desktop.png" width="420" alt="Protótipo: Comprovante no desktop"> |
| Histórico | <img src="docs/prototipo/prototipo.cy.js/hist_rico_de_pedidos_mobile.png" width="200" alt="Protótipo: Histórico no celular"> | <img src="docs/prototipo/prototipo.cy.js/hist_rico_de_pedidos_desktop.png" width="420" alt="Protótipo: Histórico no desktop"> |

</details>

## Decisões de UX/UI

- **Identidade própria:** "Rosa dos Ventos", em tons de azul.
- **Mobile-first:** barra fixa com total e acesso ao carrinho no celular; o carrinho vira gaveta lateral em telas maiores.
- **Contexto preservado:** detalhe e carrinho abrem sobre o cardápio, sem perder busca e filtro.
- **Finalização em duas etapas:** identificação e revisão, com o pagamento na entrega informado.
- **Feedback:** avisos curtos, esqueletos de carregamento, estados de erro com "Tentar novamente" e estados vazios.
- **Acessibilidade:** labels, foco visível, uso por teclado nos modais e estados que não dependem só de cor.

## Decisões técnicas

- Chamadas de dados isoladas em `src/services/`, com o mesmo contrato no mock e na API real.
- Dados da API e do `localStorage` são validados antes de chegar à tela.
- O carrinho só é limpo depois da confirmação; em caso de falha, é mantido.
- O comprovante usa os valores gravados no pedido, sem recalcular.

## Funcionalidades

**Concluídas:** RF-01 a RF-11, incluindo impressão do comprovante; cardápio HTML com busca, filtros, carrinho e `localStorage`.

**Pendências:** diferenciais do RF-12 (favoritos, mais pedidos) e testes unitários.

## Limitações

- Não há API real nem banco de dados; o modo `real` não foi testado contra um servidor.
- Sem pagamento e sem autenticação. Os dados ficam só no navegador usado.
- Testado no Google Chrome (computador) e em um celular Xiaomi Poco M7 Pro. Outros navegadores não foram testados.
- O teste de impressão não roda no Firefox.

## Capturas de tela

| Tela | Celular | Desktop |
|---|---|---|
| Cardápio | <img src="docs/telas/capturas.cy.js/celular-1-cardapio.png" width="200" alt="Cardápio no celular"> | <img src="docs/telas/capturas.cy.js/desktop-1-cardapio.png" width="420" alt="Cardápio no desktop"> |
| Detalhe | <img src="docs/telas/capturas.cy.js/celular-2-detalhe.png" width="200" alt="Detalhe no celular"> | <img src="docs/telas/capturas.cy.js/desktop-2-detalhe.png" width="420" alt="Detalhe no desktop"> |
| Carrinho | <img src="docs/telas/capturas.cy.js/celular-3-carrinho.png" width="200" alt="Carrinho no celular"> | <img src="docs/telas/capturas.cy.js/desktop-3-carrinho.png" width="420" alt="Carrinho no desktop"> |
| Identificação | <img src="docs/telas/capturas.cy.js/celular-4-identificacao.png" width="200" alt="Identificação no celular"> | <img src="docs/telas/capturas.cy.js/desktop-4-identificacao.png" width="420" alt="Identificação no desktop"> |
| Revisão | <img src="docs/telas/capturas.cy.js/celular-5-revisao.png" width="200" alt="Revisão no celular"> | <img src="docs/telas/capturas.cy.js/desktop-5-revisao.png" width="420" alt="Revisão no desktop"> |
| Comprovante | <img src="docs/telas/capturas.cy.js/celular-6-comprovante.png" width="200" alt="Comprovante no celular"> | <img src="docs/telas/capturas.cy.js/desktop-6-comprovante.png" width="420" alt="Comprovante no desktop"> |
| Histórico | <img src="docs/telas/capturas.cy.js/celular-7-historico.png" width="200" alt="Histórico no celular"> | <img src="docs/telas/capturas.cy.js/desktop-7-historico.png" width="420" alt="Histórico no desktop"> |
| Cardápio HTML | <img src="docs/telas/capturas.cy.js/celular-8-cardapio-html.png" width="200" alt="Cardápio HTML no celular"> | <img src="docs/telas/capturas.cy.js/desktop-8-cardapio-html.png" width="420" alt="Cardápio HTML no desktop"> |

## Uso de IA

- **Claude** (Anthropic): apoio no planejamento, no código, nos testes automatizados, na revisão e neste README.
- **Gemini** (Google): apoio durante o desenvolvimento.
- **Stitch** (Google): geração do design das telas e das fotos dos pratos.

Fiz ajustes no design gerado e atualizei no próprio Stitch. Os dados são fictícios.
