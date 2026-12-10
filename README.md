<div align="center">

# 🧭 Rosa dos Ventos

**Delivery de comida caseira e lanches, pensado primeiro para o celular.**
Teste técnico Front-End Júnior/Pleno · Proceyed

**[▶ Ver demonstração](https://gaby-mvi.github.io/proceyed-teste/)** · [Cardápio HTML](https://gaby-mvi.github.io/proceyed-teste/cardapio/)

![React](https://img.shields.io/badge/React_19-20232a?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![HTML/CSS/JS](https://img.shields.io/badge/HTML_·_CSS_·_JS-E34F26?style=flat&logo=html5&logoColor=white)
![Cypress](https://img.shields.io/badge/Cypress-17202C?style=flat&logo=cypress&logoColor=white)

<br>

<img src="docs/telas/capturas.cy.js/celular-1-cardapio.png" width="170" alt="Cardápio no celular">
<img src="docs/telas/capturas.cy.js/celular-3-carrinho.png" width="170" alt="Carrinho no celular">
<img src="docs/telas/capturas.cy.js/celular-5-revisao.png" width="170" alt="Revisão do pedido no celular">
<img src="docs/telas/capturas.cy.js/celular-6-comprovante.png" width="170" alt="Comprovante no celular">

<br>

[Demonstração](#-demonstração) · [Como rodar](#-como-rodar) · [Telas](#-telas) · [Decisões](#-decisões-que-tomei) · [Uso de IA](#-como-usei-ia) · [Limitações](#-o-que-ficou-de-fora)

</div>

---

## 🎬 Demonstração

Abra no celular ou no computador: **https://gaby-mvi.github.io/proceyed-teste/**. O app usa o modo mock, então os dados ficam só no seu navegador.

<div align="center">
  <img src="docs/demo.gif" width="280" alt="Fluxo no celular: adicionar pratos, finalizar o pedido e ver o comprovante">
</div>

## 📦 O que tem aqui

| Pasta | Conteúdo |
|---|---|
| `react-app/` | A jornada completa do cliente: cardápio, detalhe, carrinho, identificação, revisão, comprovante e histórico |
| `menu-html-js/` | O cardápio independente, só com HTML, CSS e JavaScript puro |
| `docs/` | Capturas de tela do app e do protótipo |

Tudo que o enunciado pediu (RF-01 a RF-11) está feito, incluindo a impressão do comprovante. Do RF-12, entraram as animações discretas; favoritos, mais pedidos e os testes unitários ficaram para depois (detalhes em [O que ficou de fora](#-o-que-ficou-de-fora)).

## 🚀 Como rodar

Precisa de Node.js 20.19+ (ou 22.12+) e npm.

**App React**

```bash
cd react-app
npm install
cp .env.example .env
npm run dev
```

Abra http://localhost:5173.

**Cardápio HTML** (usa módulos e `fetch`, então precisa de servidor local; rode depois do `npm install` acima)

```bash
cd react-app
npm run serve:html
```

Abra http://localhost:5500. Para ver os estados especiais, acrescente `?falha` ou `?vazio` ao endereço.

<details>
<summary><b>Todos os comandos</b> (dentro de <code>react-app/</code>)</summary>

<br>

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | checagem de tipos e build de produção |
| `npm run lint` | ESLint |
| `npm run e2e` | sobe o app e o cardápio HTML e roda os testes de ponta a ponta |
| `npm run e2e:ver` | o mesmo, com a janela do Cypress |
| `npm run capturas` | gera as imagens deste README |

Antes de `e2e` ou `capturas`, feche outros servidores nas portas 5173 e 5500.

</details>

<details>
<summary><b>Modo mock e API real</b></summary>

<br>

Configurado no `.env`:

| Variável | Valores | Padrão |
|---|---|---|
| `VITE_API_MODE` | `mock` ou `real` | `mock` |
| `VITE_API_URL` | endereço da API | `http://localhost:8080` |

**A entrega usa o modo mock.** Os produtos vêm de `src/data/produtos.json`, e clientes e pedidos ficam no `localStorage`. O mock faz o papel da API e revalida estoque e preço ao criar o pedido.

Endpoints usados no modo `real`:

- `GET /api/produtos` e `GET /api/produtos/{id}`
- `GET /api/clientes/{id}`, `POST /api/clientes` e `PUT /api/clientes/{id}`
- `GET /api/pedidos`, `GET /api/pedidos/{id}` e `POST /api/pedidos`

Para provocar situações no mock, use o console do navegador:

```js
localStorage.setItem('rdv:mock:falha', '1')      // todas as chamadas falham
localStorage.removeItem('rdv:mock:falha')        // volta ao normal
localStorage.setItem('rdv:mock:cancelado', '1')  // mostra o pedido 1 como cancelado
```

</details>

## 📱 Telas

Mobile-first: comecei pelo celular e depois abri para o desktop.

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

<details>
<summary><b>🎨 Ver o protótipo que usei como referência</b></summary>

<br>

O design saiu do Stitch e eu atualizei por lá. Ele guiou a construção, mas o app final tem algumas diferenças. A principal: no desktop, o protótipo mostra o "Seu pedido" como painel lateral fixo, e no app ele abre como gaveta.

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

## 🧠 Decisões que tomei

**De UX/UI**

- **Identidade própria.** "Rosa dos Ventos", em tons de azul, em vez de um visual genérico de delivery.
- **Card compacto no celular,** com a foto ao lado do texto, para mostrar mais pratos, preços e botões na primeira tela. Em troca, a foto fica menor.
- **Busca e filtros na mesma linha no desktop,** para o cardápio começar mais acima.
- **Detalhes de cardápio impresso:** linha pontilhada entre item e preço, e a rosa dos ventos ao fundo dos estados vazio e de erro.
- **Animações com função:** entrada dos cards, pulso no contador ao adicionar, troca de etapas e confirmação do pedido.
- **Barra fixa no celular** com o total e o acesso ao carrinho, porque é o que o cliente mais precisa na mão. Em telas maiores o carrinho vira gaveta lateral.
- **Contexto preservado.** Detalhe e carrinho abrem por cima do cardápio, então a busca e o filtro não se perdem.
- **Finalização em duas etapas** (identificação e revisão), com o pagamento na entrega avisado antes de confirmar.
- **Feedback em tudo:** avisos curtos, esqueletos de carregamento, erro com "Tentar novamente" e estados vazios.
- **Acessibilidade:** labels, foco visível, teclado nos modais e estados que não dependem só de cor.

**Técnicas**

- Animações em CSS puro, com `transform` e `opacity`, sem biblioteca nova. Com `prefers-reduced-motion` elas são desativadas ou reduzidas ao mínimo, e a impressão do comprovante não é afetada.
- Chamadas de dados isoladas em `src/services/`, com o mesmo contrato no mock e na API real.
- Dados vindos da API e do `localStorage` são validados antes de chegar à tela.
- O carrinho só é limpo depois da confirmação; se o envio falhar, ele é mantido.
- O comprovante usa os valores gravados no pedido, sem recalcular.

## ✅ Como testei

- **Testes automatizados (Cypress, ponta a ponta):** o fluxo inteiro do app (busca, filtros, prato indisponível, carrinho, pedido, comprovante, histórico e falha do servidor), o cardápio HTML e o CSS de impressão do comprovante.
- **Na mão:** no Google Chrome, no computador, e no meu celular, um Xiaomi Poco M7 Pro.
- Também conferi o layout em larguras de 320 a 1280 px, sem rolagem horizontal.

## 🤖 Como usei IA

Usei IA do começo ao fim e prefiro deixar isso claro. O que eu fiz e o que a IA fez:

| | Eu | IA |
|---|---|---|
| **Design** | Ajustei as telas geradas e atualizei no Stitch | **Stitch** gerou o design das telas e as fotos dos pratos |
| **Planejamento** | Escolhi o escopo, a identidade e o que ficava para depois | **Claude** e **Gemini** ajudaram a organizar os dias de trabalho |
| **Código** | Montei o projeto, rodei, li e ajustei | **Claude** ajudou a escrever e revisar o código |
| **Visual e animações** | Escolhi as melhorias, apliquei os arquivos e rodei os testes | **Claude** revisou as telas, sugeriu as melhorias e escreveu o código delas |
| **Testes** | Rodei tudo e testei no celular | **Claude** escreveu os testes do Cypress e as capturas de tela |
| **README** | Revisei e reescrevi do meu jeito | **Claude** ajudou na primeira versão |

Os dados do cardápio e dos clientes são fictícios.

## 🚧 O que ficou de fora

- **Parte dos diferenciais do RF-12** (favoritos, mais pedidos) e **testes unitários**: não deu tempo.
- **Não há API real nem banco de dados.** O modo `real` está implementado, mas não foi testado contra um servidor.
- Sem pagamento e sem autenticação; os dados ficam só no navegador usado.
- Só testei no Chrome e no Poco M7 Pro. Outros navegadores ficaram sem teste, e o teste automático de impressão não roda no Firefox.
- O detalhe e o carrinho têm animação ao abrir, mas ainda não ao fechar.

---

<div align="center">

Feito por **Gabriela Rosa**

</div>
