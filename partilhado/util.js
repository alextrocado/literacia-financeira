/* Utilitários partilhados pelas atividades de Literacia Financeira.
 * Script clássico (funciona em file://) e módulo Node (para testes). */
(function (root) {
  'use strict';

  function arred(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  function euros(n) {
    var v = arred(n);
    var sinal = v < 0 ? '−' : '';
    var partes = Math.abs(v).toFixed(2).split('.');
    /* Norma portuguesa: a partir de 5 algarismos, grupos de 3 separados por espaço (que não quebra). */
    if (partes[0].length > 4) partes[0] = partes[0].replace(/\B(?=(\d{3})+$)/g, '\u00a0');
    return sinal + partes[0] + ',' + partes[1] + ' €';
  }

  function normalizarCodigo(s) {
    return String(s || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/\s+/g, '')
      .toUpperCase();
  }

  function copia(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function armazenamento() {
    try {
      var ls = root.localStorage;
      if (!ls) return null;
      var k = '__lf_teste__';
      ls.setItem(k, '1');
      ls.removeItem(k);
      return ls;
    } catch (e) {
      return null;
    }
  }

  function criarEstado(chave, inicial) {
    var ls = armazenamento();
    var memoria = copia(inicial);
    if (ls) {
      try {
        var guardado = ls.getItem(chave);
        if (guardado) {
          var lido = JSON.parse(guardado);
          /* Um estado guardado por uma versão anterior pode não ter os campos novos: completa-os. */
          if (lido && typeof lido === 'object' && !Array.isArray(lido) && inicial && typeof inicial === 'object') {
            Object.keys(inicial).forEach(function (k) { if (!(k in lido)) lido[k] = copia(inicial[k]); });
          }
          memoria = lido;
        }
      } catch (e) { /* estado corrompido: começa de novo */ }
    }
    function gravar() {
      if (!ls) return;
      try { ls.setItem(chave, JSON.stringify(memoria)); } catch (e) { /* sem espaço: segue em memória */ }
    }
    return {
      persistente: !!ls,
      get: function () { return copia(memoria); },
      set: function (obj) { memoria = copia(obj); gravar(); },
      reset: function () {
        memoria = copia(inicial);
        if (ls) { try { ls.removeItem(chave); } catch (e) { /* ignorar */ } }
      },
    };
  }

  function temporizador(el, segundos) {
    var restante = segundos;
    var id = null;
    function mostrar() {
      var m = Math.floor(restante / 60);
      var s = restante % 60;
      el.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      el.classList.toggle('terminou', restante <= 0);
    }
    function pausar() { if (id) { clearInterval(id); id = null; } }
    function iniciar() {
      if (id || restante <= 0) return;
      id = setInterval(function () {
        restante = Math.max(0, restante - 1);
        mostrar();
        if (restante <= 0) pausar();
      }, 1000);
    }
    mostrar();
    return {
      iniciar: iniciar,
      pausar: pausar,
      aCorrer: function () { return !!id; },
      repor: function (seg) { pausar(); restante = seg; mostrar(); },
    };
  }

  /* Pequeno ajudante para criar elementos: h('div', {class:'x'}, 'texto', filho) */
  function h(tag, attrs) {
    var el = root.document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === false || v === null || v === undefined) return;
        if (k.slice(0, 2) === 'on' && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else if (k === 'html') el.innerHTML = v;
        else el.setAttribute(k, v === true ? '' : v);
      });
    }
    for (var i = 2; i < arguments.length; i++) {
      var filho = arguments[i];
      if (filho === null || filho === undefined || filho === false) continue;
      if (Array.isArray(filho)) filho.forEach(function (f) { if (f) el.append(f); });
      else el.append(filho);
    }
    return el;
  }

  var api = {
    arred: arred,
    euros: euros,
    normalizarCodigo: normalizarCodigo,
    criarEstado: criarEstado,
    temporizador: temporizador,
    h: h,
  };
  root.LF = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
