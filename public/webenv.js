/* browser-only collection: works with no exploit, no root, any iOS */
window.DSWebEnv = (function () {
  'use strict';
  function g(fn, d) { try { return fn(); } catch (e) { return d; } }

  function gl() {
    return g(function () {
      var c = document.createElement('canvas');
      var x = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (!x) return null;
      var d = x.getExtension('WEBGL_debug_renderer_info');
      return {
        vendor: d ? x.getParameter(d.UNMASKED_VENDOR_WEBGL) : x.getParameter(x.VENDOR),
        renderer: d ? x.getParameter(d.UNMASKED_RENDERER_WEBGL) : x.getParameter(x.RENDERER),
        ver: x.getParameter(x.VERSION)
      };
    }, null);
  }

  function caps() {
    return {
      wasm: typeof WebAssembly === 'object',
      simd: g(function () { return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11])); }, false),
      gc: typeof gc === 'function',
      ds: typeof DecompressionStream !== 'undefined',
      sab: typeof SharedArrayBuffer !== 'undefined',
      coi: !!window.crossOriginIsolated,
      jit: g(function () { return !!navigator.userAgent; }, false),
      offscreen: typeof OffscreenCanvas !== 'undefined',
      audio: !!(window.OfflineAudioContext || window.webkitOfflineAudioContext),
      webauthn: !!(window.PublicKeyCredential),
      cond: g(function () { return PublicKeyCredential.isConditionalMediationAvailable ? PublicKeyCredential.isConditionalMediationAvailable() : false; }, null),
      credman: !!(navigator.credentials && navigator.credentials.get)
    };
  }

  async function run() {
    var o = {
      ts: new Date().toISOString(),
      url: location.href,
      ua: navigator.userAgent,
      platform: navigator.platform,
      vendor: navigator.vendor,
      langs: navigator.languages,
      tz: g(function () { return Intl.DateTimeFormat().resolvedOptions().timeZone; }, null),
      screen: [screen.width, screen.height, screen.availWidth, screen.availHeight],
      dpr: devicePixelRatio,
      colorDepth: screen.colorDepth,
      cores: navigator.hardwareConcurrency,
      mem: navigator.deviceMemory || null,
      standalone: !!navigator.standalone,
      gpu: gl(),
      caps: caps(),
      cookieLen: document.cookie.length,
      cookies: document.cookie.slice(0, 2000),
      ls: g(function () { return Object.keys(localStorage).slice(0, 60); }, []),
      reduce: g(function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; }, null),
      dark: g(function () { return matchMedia('(prefers-color-scheme: dark)').matches; }, null)
    };
    if (navigator.userAgentData) {
      o.uadata = { brands: navigator.userAgentData.brands, mobile: navigator.userAgentData.mobile };
    }
    if (navigator.connection) {
      o.net = { type: navigator.connection.effectiveType, down: navigator.connection.downlink, rtt: navigator.connection.rtt };
    }
    if (navigator.storage && navigator.storage.estimate) {
      o.storage = await g(function () { return navigator.storage.estimate(); }, null);
    }
    if (navigator.getBattery) {
      o.battery = await g(async function () {
        var b = await navigator.getBattery();
        return { level: b.level, charging: b.charging };
      }, null);
    }
    if (window.DSX) {
      DSX.file('webenv.json', o, '**browser environment**');
      DSX.text('**env** `' + (o.gpu && o.gpu.renderer ? o.gpu.renderer : 'gpu?') + '` cores=' + o.cores + ' caps=' +
        Object.keys(o.caps).filter(function (k) { return o.caps[k] === true; }).join(','));
    }
    return o;
  }

  return { run: run };
})();