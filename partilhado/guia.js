/* Guia do professor: uma página para ler no iPad antes da aula.
 * Cada atividade chama LF.guia.montar(dados) a partir do seu guia.html. */
(function () {
  'use strict';
  var h = LF.h;
  var NIVEIS = ['1 · Inicial', '2 · Em desenvolvimento', '3 · Adequado', '4 · Excelente'];

  function lista(itens, ordenada) {
    return h(ordenada ? 'ol' : 'ul', null, itens.map(function (t) { return h('li', null, t); }));
  }

  function minutoAMinuto(fases) {
    var inicio = 0;
    return h('table', { class: 'guia-tabela' },
      h('thead', null, h('tr', null, h('th', null, 'Tempo'), h('th', null, 'Fase'), h('th', null, 'O que fazer e dizer'))),
      h('tbody', null, fases.filter(function (f) { return f.minutos > 0; }).map(function (f) {
        var de = inicio; inicio += f.minutos;
        return h('tr', null,
          h('td', { class: 'guia-tempo' }, de + '–' + inicio + "'"),
          h('td', null, h('strong', null, f.titulo), f.codigo ? h('div', { class: 'discreto' }, 'Código: ' + f.codigo) : null),
          h('td', null, f.notas || ''));
      })));
  }

  function rubrica(criterios) {
    return h('div', { class: 'guia-rolar' }, h('table', { class: 'guia-tabela guia-rubrica' },
      h('thead', null, h('tr', null, h('th', null, 'Critério'), NIVEIS.map(function (n) { return h('th', null, n); }))),
      h('tbody', null, criterios.map(function (r) {
        return h('tr', null, h('td', null, h('strong', null, r[0])), r.slice(1).map(function (d) { return h('td', null, d); }));
      }))));
  }

  /* Junta os descritores do Referencial marcados no conteúdo (campo "referencial"). */
  function descritores(conteudo) {
    var mapa = {};
    (function recolher(o) {
      if (Array.isArray(o)) { o.forEach(recolher); return; }
      if (!o || typeof o !== 'object') return;
      if (o.referencial) mapa[o.referencial] = true;
      Object.keys(o).forEach(function (k) { if (k !== 'referencial') recolher(o[k]); });
    })(conteudo);
    return Object.keys(mapa).sort(function (a, b) { return a.localeCompare(b, 'pt'); });
  }

  function seccao(id, titulo, conteudo) {
    return h('section', { class: 'cartao pilha guia-seccao', id: id }, h('h2', null, titulo), conteudo);
  }

  function montar(d) {
    var desc = d.descritores || descritores(d.conteudo);
    var indice = [
      ['comecar', 'Começar em 3 passos'], ['antes', 'Antes da aula'], ['minutos', 'Minuto a minuto'],
      ['frases', 'Frases-chave'], ['valores', 'Valores do jogo'], ['rede', 'Se a rede falhar'],
      ['rubrica', 'Rubrica'], ['alinhamento', 'Alinhamento curricular'],
    ].concat(d.atualizar ? [['atualizar', 'Manter os valores certos']] : []);

    document.getElementById('guia').append(
      h('header', { class: 'guia-topo', style: 'border-top-color:' + d.cor },
        h('a', { href: '../index.html', class: 'discreto' }, '← Todas as atividades'),
        h('span', { class: 'guia-ciclo' }, d.ciclo),
        h('h1', null, d.titulo),
        h('p', { class: 'guia-ideia' }, d.ideia),
        h('div', { class: 'linha-flex' },
          h('a', { class: 'botao botao--grande', style: 'background:' + d.cor + ';border-color:' + d.cor + ';color:#fff', href: 'mesa.html' }, '▶ Começar a aula (projetar este ecrã)'))),
      h('nav', { class: 'guia-indice', 'aria-label': 'Secções do guia' }, indice.map(function (s) { return h('a', { href: '#' + s[0] }, s[1]); })),

      seccao('comecar', 'Começar em 3 passos', lista([
        h('span', null, h('strong', null, 'Projetar. '), 'No seu iPad, toque em "Começar a aula" e espelhe o ecrã no projetor (Centro de Controlo → Espelhamento, ou cabo).'),
        h('span', null, h('strong', null, 'Mostrar o QR. '), 'Cada aluno lê o QR com a câmara do iPad, fica com uma alcunha e escolhe a equipa (o número da mesa onde está sentado). O contador no rodapé diz quantos já entraram.'),
        h('span', null, h('strong', null, 'Tocar ▶. '), 'Avance com "Seguinte →". Os iPads dos alunos acompanham a fase que está no projetor; os gráficos enchem-se à medida que respondem.'),
      ], true)),

      seccao('antes', 'Antes da aula', h('div', { class: 'pilha' },
        lista([
          h('span', null, 'Uma vez por escola, uns dias antes: abrir a ', h('a', { href: '../teste-ligacao.html' }, 'página de teste de ligação'), ' no iPad do professor e no de um aluno, na rede da escola.'),
          'iPads carregados. Os alunos sentam-se em equipas de 3 ou 4, e cada mesa tem um número.',
          'Não é preciso imprimir nada nem criar contas. Não se recolhem nomes: cada aluno recebe uma alcunha.',
          'Várias turmas podem jogar ao mesmo tempo: cada mesa tem o seu código de sessão.',
        ].concat(d.antes || [])))),

      seccao('minutos', 'Minuto a minuto (90 minutos)', h('div', { class: 'guia-rolar' }, minutoAMinuto(d.conteudo.fases))),
      seccao('frases', 'Frases-chave', lista(d.frases)),
      seccao('valores', 'Valores do jogo', h('table', { class: 'guia-tabela' }, h('tbody', null, d.valores.map(function (v) {
        return h('tr', null, h('td', null, h('strong', null, v[0])), h('td', null, v[1]));
      })))),
      seccao('rede', 'Se a rede falhar', lista([
        'A aula continua. Se um iPad perder a ligação, o aluno vê um campo para escrever o código; o código de cada fase aparece no projetor ("Sem rede? Código: …").',
        'Se o serviço em direto não responder de todo, a mesa abre no modo sem rede: mostra os códigos em grande e os gráficos ficam de fora. Os alunos jogam na mesma e a discussão faz-se de braço no ar.',
        'Um aluno que recarregue a página volta onde estava: o progresso fica guardado no próprio iPad.',
      ])),
      seccao('rubrica', 'Rubrica de avaliação', h('div', { class: 'pilha' },
        h('p', null, 'Observar durante a aula, por equipa ou por aluno. A avaliação é formativa: serve para dar feedback, nunca para premiar quem "ganhou" mais dinheiro. O pré/pós-teste aparece no projetor no fecho (percentagem de acertos antes e depois).'),
        rubrica(d.rubrica))),
      seccao('alinhamento', 'Alinhamento curricular', h('div', { class: 'pilha' },
        lista(d.documentos),
        h('h3', null, 'Referencial de Educação Financeira: o que se trabalha'),
        lista(desc))),
      d.atualizar ? seccao('atualizar', 'Manter os valores certos', lista(d.atualizar)) : null,
      h('p', { class: 'discreto guia-fim' }, 'Conteúdos CC BY-SA 4.0 · Código MIT. Empresas, bancos e influencers são fictícios.'));
  }

  window.LF.guia = { montar: montar };
})();
