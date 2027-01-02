/* 공고문 작성 프로그램의 서버판 시작 부분.
   1) 적격심사 서버의 이음 화면(iframe)에서 로그인을 확인하고 자료 여는 열쇠를 받는다. 비밀번호와 로그인 표는 이 화면으로 오지 않는다.
   2) 서비스 워커(sw.js)가 잠근 파일을 풀면 프로그램 화면(app.html)을 이 자리에 올린다.
   3) 프로그램이 쓰던 window.claude(계정 저장, 파일 저장, 사용자)를 서버에 잇는다. 프로그램 소스는 그대로 둔다. */
(() => {
  'use strict';
  const API = 'https://script.google.com/macros/s/AKfycbzep9tMZPK522ZnE-Qqb8Xx8pXsr0_a_sCKICGwHiOgB6TRDz856vN1AsUfucvQY34b/exec?p=notice', FROM = /^https:\/\/[a-z0-9-]+\.googleusercontent\.com$/, W = document.getElementById('btw'), M = document.getElementById('btm'), say = t => { M.textContent = t; };
  /* 이 기기의 저장 자리 손보기: 로그아웃하는 동안에는 쓰지 않는다. 지니를 깨운 기록(qe.gn, qe.gnq)은 적격심사 첫 페이지와 섞이지 않게 여기서만 쓰는 이름(nt.gn, nt.gnq)으로 돌린다 */
  const SP = Storage.prototype, set0 = SP.setItem, get0 = SP.getItem, gk = k => /^qe\.gnq?$/.test(k) ? 'nt' + k.slice(2) : k; let gnOff = false;
  SP.setItem = function (k, v) { if (this === localStorage) { if (gone || gnOff && gk(k) !== k) return; k = gk(k); } return set0.call(this, k, v); };
  SP.getItem = function (k) { return get0.call(this, this === localStorage ? gk(k) : k); };
  let U = null, on = false, n = 0, ready = false, fr; const Q = new Map();
  /* 로그인 화면 위의 줄: 소개 화면(g/)으로 돌아간다. 프로그램을 연 뒤(로그인 시간이 끝나 다시 묻는 때)에는 쓰던 공고가 있으므로 나오지 않는다 */
  const B = document.getElementById('btb'), IN = sessionStorage.getItem('nt.in'), strip = () => { if (!on) B.hidden = false; };
  B.lastElementChild.textContent = IN === 'join' ? '계정이 없으면 아래 로그인 칸의 “계정신청”을 누르세요.' : ''; B.firstElementChild.onclick = () => { sessionStorage.removeItem('nt.in'); sessionStorage.setItem('nt.g', '1'); location.reload(); };
  const fail = t => { strip(); W.hidden = false; W.classList.remove('on'); M.innerHTML = ''; const b = document.createElement('button'); b.type = 'button'; b.textContent = '다시 열기'; b.style.cssText = 'font:inherit;padding:8px 18px;margin-top:12px'; b.onclick = () => location.reload(); const d = document.createElement('div'); d.append(t, document.createElement('br'), b); M.append(d); };
  /* 이음 화면이 보낸 것인지: 우리 iframe 안쪽 창에서, 정해진 주소로 온 것만 받는다 */
  const mine = e => { if (!FROM.test(e.origin)) return false; let w = e.source; for (let i = 0; w && i < 6; i++) { if (w === fr.contentWindow) return true; if (w === w.parent) return false; w = w.parent; } return false; };
  let br = null, bo = '';
  const call = (fn, ...a) => new Promise((ok, no) => { if (!br) return no(Object.assign(new Error('서버에 연결되지 않았습니다.'), { code: 'ERROR' })); const id = ++n; Q.set(id, { ok, no }); br.postMessage({ nt: 1, t: 'call', id, fn, a }, bo); });
  addEventListener('message', e => {
    const d = e.data; if (!d || d.nt !== 1 || !mine(e)) return; br = e.source; bo = e.origin; ready = true;
    if (d.t === 'show') { strip(); W.hidden = false; W.classList.add('on'); }
    else if (d.t === 'in') { if (on && U.id !== d.user.id) return location.reload(); U = d.user; if (on) W.hidden = true; else { W.classList.remove('on'); open(d.key, d.akey, d.okey); } }
    else if (d.t === 're') { const q = Q.get(d.id); Q.delete(d.id); if (q) d.err ? q.no(Object.assign(new Error(d.err.msg), { code: d.err.code })) : q.ok(d.v); }
    else if (d.t === 'hide') W.hidden = true;
    else if (d.t === 'say') { try { window.PREF.H.toast(d.msg); } catch (x) { } }
    else if (d.t === 'bye') bye();
  });

  /* ── 자료 열기 ── */
  const worker = async () => {
    if (!('serviceWorker' in navigator)) throw new Error('이 브라우저에서는 쓸 수 없습니다. 최신 크롬이나 엣지에서 여세요.');
    await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); await navigator.serviceWorker.ready;
    /* 강력 새로고침(Ctrl+F5)으로 열면 이 화면이 워커에 이어지지 않는다. 그때는 한 번만 다시 연다 */
    if (!navigator.serviceWorker.controller) await new Promise((ok, no) => { const t = setTimeout(() => { if (sessionStorage.getItem('nt.re')) no(new Error('자료를 푸는 부분이 켜지지 않았습니다. 창을 닫고 다시 여세요.')); else { sessionStorage.setItem('nt.re', '1'); location.reload(); } }, 3000); navigator.serviceWorker.addEventListener('controllerchange', () => { clearTimeout(t); ok(); }, { once: true }); });
    sessionStorage.removeItem('nt.re');
  };
  const tell = m => new Promise((ok, no) => { const c = new MessageChannel(); c.port1.onmessage = e => e.data.err ? no(new Error(e.data.err)) : ok(e.data.v); navigator.serviceWorker.controller.postMessage(m, [c.port2]); });
  async function open(key, akey, okey) {
    try {
      /* 서버(Apps Script)에 아직 없는 기능은 화면에서도 뺀다: me 내 정보, pw 비밀번호 변경, dept 우리 부서 공고문, bbs 게시판과 오류 신고 */
      const has = U.fn || []; ['me', 'pw', 'dept', 'bbs'].forEach(k => { if (!has.includes(k)) { delete window.BIDSRV[k]; document.documentElement.classList.add('no-' + k); } });
      on = true; B.hidden = true; say('자료를 여는 중입니다.'); await worker(); await tell({ t: 'start', key, akey, okey }); swap();
      const r = await fetch('app.html'); if (!r.ok) throw new Error('app.html ' + r.status); const D = new DOMParser().parseFromString(await r.text(), 'text/html');
      document.title = D.title; const css = [...D.head.querySelectorAll('link[rel=stylesheet],style')].map(x => document.importNode(x, true));
      await Promise.all(css.map(x => new Promise(ok => { if (x.tagName === 'LINK') { x.onload = x.onerror = ok; } else ok(); document.head.append(x); })));
      const sc = [...D.body.querySelectorAll('script')]; sc.forEach(x => x.remove()); W.before(...[...D.body.childNodes].map(x => document.importNode(x, true)));
      sc.forEach(x => { const s = document.createElement('script'); s.textContent = x.textContent; document.body.append(s); }); W.hidden = true; genie();
    } catch (e) { fail(/decrypt|OperationError/i.test(e.name + e.message) ? '자료를 풀지 못했습니다. 관리자에게 알려 주세요.' : e.message && /[가-힣]/.test(e.message) ? e.message : '자료를 불러오지 못했습니다. 인터넷 연결을 확인하세요.'); }
  }

  /* ── 이 기기에 남는 자료를 사람마다 나눈다 ── 프로그램은 쓰던 공고를 이 브라우저에도 둔다. 다른 사람이 로그인하면 앞사람 것을 따로 치워 두고, 로그아웃하면 지운다 */
  const APP = k => /^(gmg\.|gongo_)/.test(k), keys = f => Object.keys(localStorage).filter(f), UK = 'nt.uid', BK = u => 'nt.s.' + u;
  function swap() {
    const was = localStorage.getItem(UK); sessionStorage.removeItem('nt.in'); sessionStorage.removeItem('nt.g'); if (was === U.id) return;
    const o = {}; keys(APP).forEach(k => { o[k] = localStorage.getItem(k); localStorage.removeItem(k); });
    if (was && Object.keys(o).length) try { localStorage.setItem(BK(was), JSON.stringify(o)); } catch (e) { }
    try { const b = JSON.parse(localStorage.getItem(BK(U.id)) || '{}'); localStorage.removeItem(BK(U.id)); Object.entries(b).forEach(([k, v]) => localStorage.setItem(k, v)); } catch (e) { }
    localStorage.setItem(UK, U.id);
  }
  async function bye() { gone = true; sessionStorage.removeItem('nt.tip'); keys(APP).concat(UK).forEach(k => localStorage.removeItem(k)); try { await tell({ t: 'stop' }); } catch (e) { } location.reload(); }
  let gone = false, left = 0;

  /* 옮겨 가기 전에: 쓰던 공고는 스스로 저장된다. 확인 창에서 고친 것과 서버에 저장하지 못한 것만 묻는다. old는 이 자리를 모르는 옛 프로그램이 열렸을 때로, 자동 저장(1.2초 뒤)만 기다린다 */
  const old = { flush() { }, dirty: () => false, save() { } }, A = () => window.BIDSRV.app || old;
  const unsaved = () => { A().flush(); return A().dirty() || bad.size > 0; }, keep = async () => { A().save(); [...bad.values()].forEach(a => wr(...a).catch(() => { })); await rest(15000); return !A().dirty() && !bad.size && !left; };

  /* ── 이름 메뉴가 부르는 것 ── 메뉴와 내 정보 창은 프로그램(pref.js)이 그린다. 비밀번호는 이 화면으로 오지 않고 이음 화면에서만 다룬다 */
  const MY = {
    async me(v) { try { Object.assign(U, JSON.parse(await call('apiNtMeSet', JSON.stringify({ name: v.name, nick: v.nick, team: v.team })))); } catch (e) { throw { msg: /[가-힣]/.test(e.message) ? e.message : '' }; } },
    pw() { if (br) br.postMessage({ nt: 1, t: 'pw' }, bo); },
    async out() {
      const x = document.querySelector('#nm button'); if (x) x.disabled = true; try { window.PREF.H.toast('저장하고 로그아웃합니다.'); } catch (e) { }
      document.activeElement && document.activeElement.blur(); await new Promise(r => setTimeout(r, 400)); for (let i = 0; i < 100 && left; i++) await new Promise(r => setTimeout(r, 200));
      if (bad.size && !confirm('서버에 저장하지 못한 내용이 있습니다. 로그아웃하면 이 기기에서도 지워집니다. 로그아웃할까요?')) { if (x) x.disabled = false; return; }
      br.postMessage({ nt: 1, t: 'out' }, bo);
    }
  };

  /* ── 프로그램이 쓰는 window.claude를 서버에 이음 ── */
  const bad = new Map();
  const at = p => { const a = p.split('/'); return a[0] === 'data' && a[1] === 'users' ? a[3] === 'lists' ? [a[4], a[5]] : ['notice', a[3]] : ['', '']; };
  /* bad: 서버에 저장하지 못한 것(자리마다 마지막 요청). 같은 자리를 다시 저장하면 빠진다 */
  const wr = async (...a) => { const k = a[1] + '/' + a[2]; left++; try { const r = await call(...a); bad.delete(k); return r; } catch (e) { bad.set(k, a); throw e; } finally { left--; } };
  const rest = async ms => { for (let i = 0, n = 0; i < ms / 100 && n < 3; i++) { n = left ? 0 : n + 1; await new Promise(r => setTimeout(r, 100)); } };
  const doc = p => { const [c, id] = at(p); return { set: v => wr('apiNtSet', c, id, JSON.stringify(v)), delete: () => wr('apiNtDel', c, id), get: async () => { const v = JSON.parse(await call('apiNtGet', c, id)); return { id, exists: v != null, data: () => JSON.parse(v) }; } }; };
  const collection = p => ({ get: async () => ({ docs: JSON.parse(await call('apiNtList', at(p)[0])).map(([id, v]) => ({ id, data: () => JSON.parse(v) })) }) });
  /* 파일 저장: 한 건이면 압축을 풀어 한글 파일 그대로 준다(압축 안의 파일이 하나일 때) */
  async function save({ filename, data }) {
    let b = data instanceof Blob ? data : new Blob([data]), name = filename; const one = await single(new Uint8Array(await b.arrayBuffer())); if (/\.zip$/i.test(filename) && one) { name = one[0].split('/').pop(); b = new Blob([one[1]]); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  async function single(u) {
    const v = new DataView(u.buffer); let e = u.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0 || v.getUint16(e + 10, true) !== 1) return null;
    const c = v.getUint32(e + 16, true), m = v.getUint16(c + 10, true), z = v.getUint32(c + 20, true), nl = v.getUint16(c + 28, true), h = v.getUint32(c + 42, true), nm = new TextDecoder().decode(u.subarray(c + 46, c + 46 + nl)); if (!/\.hwpx$/i.test(nm)) return null;
    const s = h + 30 + v.getUint16(h + 26, true) + v.getUint16(h + 28, true), d = u.slice(s, s + z); if (m === 0) return [nm, d]; if (m !== 8) return null;
    return [nm, new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())];
  }
  const CAP = { user: { id: async () => U.id, isOwner: async () => U.admin }, db: { doc, collection }, downloads: { save } };
  window.claude = { use: async k => CAP[k] };

  /* ── 프로그램에서 서버판일 때만 쓰는 것(build.js가 끼워 넣는 자리에서 부름) ── */
  const z = s => String(s || '').replace(/\s/g, ''), G2 = new Map();
  window.BIDSRV = {
    user: () => U, me: MY.me, pw: MY.pw, out: MY.out,
    /* 게시판: 서버의 apiNtBbs… 함수. 값은 글자로 보내고 답은 JSON을 풀어 돌려준다. 새 서버로 옮기면 call만 갈아 끼운다 */
    bbs: (fn, ...a) => call('apiNtBbs' + fn, ...a).then(s => JSON.parse(s)),
    /* 우리 부서 공고문: 보기만 한다 */
    dept: { list: () => call('apiNtDept').then(s => JSON.parse(s)), get: (k, id) => call('apiNtDeptGet', k, id).then(s => JSON.parse(s)) },
    /* 계정의 소속 기관에 맞는 틀 이름. 없으면 빈 글자 */
    org() {
      if (this._o !== undefined) return this._o; const X = window.ORGX || {}, T0 = window.TPL || {}, o = z(U.org), sido = window.GEN.sido, K = Object.keys(T0).filter(k => !(X[k] || {}).h); let hit = ''; if (!o) return this._o = '';
      /* 나라장터 수요기관 이름은 "경기도 고양시"처럼 시·도를 앞에 붙인다. 전남광주는 합치기 전 이름도 본다 */
      const tops = k => { const s = sido(k); return s === '전남광주통합특별시' ? [s, '전라남도', '광주광역시'] : [s]; };
      hit = K.find(k => { const f = z(T0[k].full || k); return !/○/.test(f) && (o === f || tops(k).some(t => o === t + f)); }) || '';
      /* 학교와 사업소처럼 이름이 따로 없는 기관은 그 시·도의 묶음 틀을 쓴다 */
      if (!hit) { const L = K.filter(k => tops(k).some(t => t && o.startsWith(t))), sc = /학교|유치원/.test(o); hit = (sc && L.find(k => /학교$/.test(k)) || /교육/.test(o) && L.find(k => /교육청·학교$|교육청 본청/.test(k)) || !sc && !/교육/.test(o) && !tops0(o) && L.find(k => /본청·사업소$/.test(k))) || ''; }
      return this._o = hit;
    },
    lock() { return !U.admin && this.org(); },
    /* 나라장터에서 바로 찾기. 같은 것은 1분 동안 다시 묻지 않음 */
    g2b(q) { const k = JSON.stringify(q), h = G2.get(k); if (h && Date.now() - h.t < 60000) return h.p; const p = call('apiNtG2b', k).then(s => JSON.parse(s)); p.catch(() => G2.delete(k)); G2.set(k, { t: Date.now(), p }); return p; }
  };
/* 시·도 바로 뒤가 시·군·구 이름이면 그 시·군·구에 딸린 곳이라 시·도 본청 틀로 묶지 않는다 */
  const tops0 = o => /^(.{2,5}?(특별자치도|특별자치시|통합특별시|특별시|광역시)|.{2,3}도)[가-힣]{1,4}?[시군구]/.test(o);

  /* ── 지니의 램프(적격심사로 오가기) ── 공용 파일 ../genie/genie.js(원본은 적격심사 소스). 없거나 못 읽어도 프로그램은 그대로 쓴다 */
  const gjs = q => new Promise((ok, no) => { const s = document.createElement('script'); s.src = '../genie/genie.js?v=1' + q; s.onload = ok; s.onerror = no; document.head.append(s); }), shown = () => !!document.querySelector('#nm button') && !document.querySelector('#ld') && W.hidden;
  /* 타고 왔을 때의 도착 화면. 도착하면 깨운 것으로 치는데, 여기서는 따로 한 번 깨워야 하므로(사용자 2026-12-28) 도착 화면만 이 한 벌에 맡기고 램프는 새로 읽은 한 벌이 맡는다 */
  let came = Promise.resolve(); try { if (/^nt/.test(sessionStorage.getItem('qe.genie') || '')) { gnOff = true; came = gjs('').then(() => { window.QGENIE.arrive('nt', () => shown() || W.classList.contains('on') || !!document.querySelector('#btm button')); }).catch(() => { }).then(() => { gnOff = false; document.documentElement.classList.remove('gnM'); }); } } catch (e) { }
  let bell = true, heard = false; window.BIDSRV.bell = () => bell;
  window.BIDSRV.setBell = v => { bell = !!v; wr('apiNtSet', 'hs', 'genie', JSON.stringify({ bell: bell ? 1 : 0 })).catch(() => { }); };
  async function genie() {
    try {
      await came; await gjs('&n'); call('apiNtGet', 'hs', 'genie').then(s => { const v = JSON.parse(JSON.parse(s) || 'null'); if (v) bell = !!v.bell; window.PREF.see(); }).catch(() => { }).finally(() => { heard = true; });
      const C = document.documentElement.classList;
      window.QGENIE.setup({
        here: 'nt', show: () => on && !gone, can: () => shown() && !C.contains('nedon'), bell: () => bell, quiet: () => true,
        dirty: unsaved, save: keep,
        go: async url => { if (A() === old) await new Promise(r => setTimeout(r, 1300)); await rest(5000); location.href = url; }
      });
      document.querySelector('header').insertAdjacentHTML('beforeend', window.QGENIE.btn());
      tip(document.querySelector('header .glb'), C);
    } catch (e) { }
  }

  /* 지니를 깨운 뒤: 램프가 흔들리며 "적격심사로 이동" 풍선이 나온다(사용자 2027-01-02). 마우스를 올리거나 글쇠로 골랐을 때마다, 그리고 들어왔을 때 한 번(6초). 지니 알림을 껐으면 올렸을 때만.
     풍선은 글만 보여 주고 누름을 받지 않는다(아래에 이전·다음 단추가 있어 잘못 누르지 않게). 이동은 램프를 눌러서 한다 */
  function tip(g, C) {
    if (!g) return; const s = document.createElement('style'), on = 'html.gnM:not(.gnZ):not(.gnA) .glb', a = h => h.split('|').map(x => `${on}:is(:hover,:focus-visible,.gnt) ${x}`).join();
    s.textContent = `.glb .gt{position:absolute;right:-4px;top:100%;z-index:45;display:none;padding:8px 14px;border-radius:13px;pointer-events:none;background:#fff;color:#20242a;box-shadow:0 6px 22px #0005,0 0 0 1px #0001;font:600 15px/1.4 "IBM Plex Sans KR","Noto Sans KR","Malgun Gothic",sans-serif;white-space:nowrap;transform-origin:calc(100% - 35px) -8px}
.glb .gt::before{content:"";position:absolute;right:27px;top:-8px;border:8px solid transparent;border-top:0;border-bottom-color:#fff}
.glb .gs{position:absolute;left:6px;top:12px;width:13px;height:13px;background:#ffcb2e;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);opacity:0;pointer-events:none}.glb .gs:nth-of-type(2){background:#fff}
${a('.gt')}{display:block;animation:gtp .32s cubic-bezier(.2,1.6,.5,1),gtn 3s .32s ease-in-out infinite}
${a('svg')}{animation:gtk 3s linear infinite}${a('.gs')}{animation:gts 3s ease-out infinite}${on} .gs.b{--x:-20px;--y:-4px;animation-delay:.18s!important}${on} .gs.c{--x:-6px;--y:-18px;animation-delay:.36s!important}
@keyframes gtp{from{transform:scale(.5);opacity:0}}@keyframes gtn{0%,30%,100%{transform:none}5%,15%{transform:rotate(-1.6deg)}10%,20%{transform:rotate(1.6deg)}}
@keyframes gtk{0%,36%,100%{transform:none}3%,11%,19%{transform:scale(1.08) rotate(-9deg)}7%,15%,23%{transform:scale(1.08) rotate(9deg)}27%{transform:rotate(-5deg)}31%{transform:rotate(3deg)}}
@keyframes gts{0%,4%{opacity:0;transform:scale(.2)}12%{opacity:1}32%,100%{opacity:0;transform:translate(var(--x,-15px),var(--y,-13px)) scale(1.1) rotate(80deg)}}
@media(prefers-reduced-motion:reduce){.glb .gt,.glb .gs,.glb svg{animation:none!important}}`; document.head.append(s);
    g.insertAdjacentHTML('beforeend', '<span class="gs"></span><span class="gs b"></span><span class="gs c"></span><span class="gt">적격심사로 이동</span>');
    const plain = () => { if (C.contains('gnM')) g.removeAttribute('title'); }; ['pointerenter', 'focus'].forEach(k => g.addEventListener(k, plain)); plain();   /* 깨운 뒤에는 브라우저의 작은 설명이 풍선과 겹치지 않게 */
    const K = 'nt.tip', T0 = Date.now(), I = setInterval(() => {
      if (sessionStorage.getItem(K) === U.id || Date.now() - T0 > 60000) return clearInterval(I);
      if (!heard || Date.now() - T0 < 1200 || document.hidden || !C.contains('gnM') || C.contains('gnZ') || C.contains('nedon') || !shown() || !g.offsetWidth || window.QGENIE.on() || document.querySelector('dialog[open],.um')) return;
      clearInterval(I); if (!bell) return; sessionStorage.setItem(K, U.id); g.classList.add('gnt'); const off = () => g.classList.remove('gnt'); setTimeout(off, 6000); addEventListener('pointerdown', off, { once: true, capture: true });
    }, 300);
  }

  fr = document.createElement('iframe'); fr.title = '로그인'; fr.src = API + (API.includes('?') ? '&' : '?') + 'h=' + location.hostname; W.append(fr); if (IN) strip();
  setTimeout(() => { if (!ready) { strip(); say('로그인 서버에 연결하는 데 시간이 걸리고 있습니다. 계속 멈춰 있으면 회사 전산망에서 script.google.com을 막았는지 확인하세요.'); } }, 15000);
})();
