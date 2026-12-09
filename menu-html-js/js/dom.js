// Ajudantes para montar a tela SEM innerHTML.
// Tudo que vem dos dados entra como texto (textContent / nó de texto), então um nome
// como "<img onerror=...>" aparece escrito na tela e nunca é interpretado como HTML.

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * el('button', { classe: 'btn', onClick: fn, disabled: true }, 'Texto', outroNo)
 * - classe  -> className
 * - onXxx   -> addEventListener('xxx')
 * - aria-*  -> sempre como texto ("true"/"false"), pois o valor false também importa
 * - false/null/undefined -> atributo ignorado; true -> atributo sem valor (disabled, hidden)
 */
export function el(tag, atributos = {}, ...filhos) {
  const no = document.createElement(tag);
  for (const [chave, valor] of Object.entries(atributos)) {
    if (chave.startsWith('aria-')) {
      if (valor != null) no.setAttribute(chave, String(valor));
    } else if (valor === false || valor == null) {
      continue;
    } else if (chave === 'classe') {
      no.className = valor;
    } else if (chave.startsWith('on')) {
      no.addEventListener(chave.slice(2).toLowerCase(), valor);
    } else {
      no.setAttribute(chave, valor === true ? '' : valor);
    }
  }
  no.append(...filhos.flat().filter((f) => f != null && f !== false)); // strings viram texto
  return no;
}

// Ícones SVG embutidos (traços do conjunto Lucide), sem biblioteca nem fonte externa.
const ICONES = {
  search: ['<circle cx="11" cy="11" r="8"/>', 'm21 21-4.3-4.3'],
  'shopping-bag': ['M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z', 'M3 6h18', 'M16 10a4 4 0 0 1-8 0'],
  plus: ['M5 12h14', 'M12 5v14'],
  minus: ['M5 12h14'],
  trash: ['M3 6h18', 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6', 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2', 'M10 11v6', 'M14 11v6'],
  x: ['M18 6 6 18', 'm6 6 12 12'],
  check: ['M20 6 9 17l-5-5'],
  alert: ['<circle cx="12" cy="12" r="10"/>', 'M12 8v4', 'M12 16h.01'],
  ban: ['<circle cx="12" cy="12" r="10"/>', 'm4.9 4.9 14.2 14.2'],
  'arrow-right': ['M5 12h14', 'm12 5 7 7-7 7'],
  utensils: ['M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2', 'M7 2v20', 'M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7'],
  'utensils-crossed': ['m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8', 'M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7', 'm2.1 21.8 6.4-6.3', 'm19 5-7 7'],
  'search-x': ['<circle cx="11" cy="11" r="8"/>', 'm21 21-4.3-4.3', 'm13.5 8.5-5 5', 'm8.5 8.5 5 5'],
  bag: ['M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z', 'M3 6h18', 'M16 10a4 4 0 0 1-8 0'],
};

/** Ícone decorativo (aria-hidden): o texto ao lado é quem descreve a ação. */
export function icone(nome, classe = '') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', `icon ${classe}`.trim());
  for (const parte of ICONES[nome] ?? []) {
    const forma = document.createElementNS(SVG_NS, parte.startsWith('<circle') ? 'circle' : 'path');
    if (parte.startsWith('<circle')) {
      for (const [, k, v] of parte.matchAll(/(\w+)="([^"]+)"/g)) forma.setAttribute(k, v);
    } else {
      forma.setAttribute('d', parte);
    }
    svg.append(forma);
  }
  return svg;
}

/** Troca os <span data-icone="nome"> do HTML pelos SVGs. */
export function hidratarIcones(raiz = document) {
  raiz.querySelectorAll('[data-icone]').forEach((marca) => {
    marca.replaceWith(icone(marca.dataset.icone, marca.className));
  });
}
