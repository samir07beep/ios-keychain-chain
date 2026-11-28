/* on-device console. Pure DOM, works on every iOS. */
window.DSLog = (function () {
  'use strict';
  var C = window.DS_CONFIG || {};
  var MAX = 500, L = [], dirty = false, ft = null, expanded = false;
  var el, body, last, stat, tog;

  function ts() { var d = new Date(); return d.toTimeString().slice(0, 8) + '.' + String(d.getMilliseconds()).padStart(3, '0'); }

  function build() {
    if (document.getElementById('dslog')) return;
    el = document.createElement('div');
    el.id = 'dslog'; el.className = 'dslog';
    el.innerHTML = '<div class="dsbar" id="dsbar"><b>&#9679;</b><span id="dslast">log</span><span class="dstog" id="dstog">open</span></div>' +
      '<div class="dsbody" id="dsbody"></div>' +
      '<div class="dsfoot"><span id="dsstat">0 lines</span><span class="dsb" id="dsdump">send</span><span class="dsb" id="dsclear">clear</span></div>';
    document.body.appendChild(el);
    body = el.querySelector('#dsbody'); last = el.querySelector('#dslast');
    stat = el.querySelector('#dsstat'); tog = el.querySelector('#dstog');
    el.querySelector('#dsbar').addEventListener('click', function () {
      expanded = !expanded; el.classList.toggle('open', expanded); tog.textContent = expanded ? 'hide' : 'open';
    });
    el.querySelector('#dsclear').addEventListener('click', function (e) {
      e.stopPropagation(); L = []; body.textContent = ''; stat.textContent = '0 lines';
    });
    el.querySelector('#dsdump').addEventListener('click', function (e) { e.stopPropagation(); flush(true); });
  }

  function log(lvl, msg) {
    build();
    var line = ts() + ' ' + lvl.toUpperCase().padEnd(4) + ' ' + String(msg);
    L.push(line);
    if (L.length > MAX) L.shift();
    var d = document.createElement('div');
    d.className = 'dline ' + lvl; d.textContent = line;
    body.appendChild(d);
    while (body.childElementCount > MAX) body.removeChild(body.firstChild);
    if (expanded) body.scrollTop = body.scrollHeight;
    last.textContent = String(msg).slice(0, 90); last.className = lvl;
    stat.textContent = L.length + ' lines';
    dirty = true;
    if (C.debugToHook && window.DSX) schedule();
  }

  function schedule() { if (ft) return; ft = setTimeout(function () { ft = null; flush(false); }, 5000); }
  function flush(force) {
    if (!dirty && !force) return;
    if (!window.DSX || !C.debugToHook) { dirty = false; return; }
    dirty = false;
    var out = L.join('\n').slice(-7000);
    if (out) DSX.text('**debug log**\n```\n' + out + '\n```');
  }

  window.addEventListener('error', function (e) { log('err', (e.message || 'error') + ' @' + e.lineno + ':' + e.colno); });
  window.addEventListener('unhandledrejection', function (e) { log('err', 'promise: ' + ((e.reason && e.reason.message) || e.reason)); });
  window.addEventListener('pagehide', function () { flush(true); });

  var api = {
    i: function (m) { log('info', m); },
    ok: function (m) { log('ok', m); },
    w: function (m) { log('warn', m); },
    e: function (m) { log('err', m); },
    d: function (m) { log('dbg', m); },
    dump: function () { return L.join('\n'); },
    flush: flush
  };
  api.info = api.i; api.dbg = api.d; api.warn = api.w; api.err = api.e;
  return api;
})();