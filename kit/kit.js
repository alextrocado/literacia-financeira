/* Ajudantes do kit imprimível */
(function (root) {
  'use strict';
  var h = root.LF.h;

  /* Agrupa os cartões em folhas de 4 (2×2). render(item) devolve o conteúdo de um cartão. */
  function renderCartoes(lista, render, titulo) {
    var folhas = [];
    for (var i = 0; i < lista.length; i += 4) {
      folhas.push(h('section', { class: 'folha' },
        h('div', { class: 'cabeca-folha' }, h('span', null, titulo || ''), h('span', null, 'Recortar pelo tracejado')),
        h('div', { class: 'cartoes' }, lista.slice(i, i + 4).map(function (item) {
          var c = render(item);
          return h('div', { class: 'cartao-recorte ' + (c.classe || '') }, c.conteudo);
        }))));
    }
    return folhas;
  }

  function barra(titulo) {
    return h('div', { class: 'barra-kit nao-imprimir' },
      h('a', { class: 'botao botao--pequeno', href: 'index.html' }, '← Kit'),
      h('strong', null, titulo),
      h('button', { type: 'button', class: 'botao botao--pequeno', onclick: function () { root.print(); } }, '🖨️ Imprimir'));
  }

  function cabeca(esquerda, direita) {
    return h('div', { class: 'cabeca-folha' }, h('span', null, esquerda), h('span', null, direita || 'Literacia Financeira · Cidadania e Desenvolvimento'));
  }

  root.LF.kit = { renderCartoes: renderCartoes, barra: barra, cabeca: cabeca };
})(typeof window !== 'undefined' ? window : globalThis);
