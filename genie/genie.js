/* 지니의 램프: 「시설공사 적격심사 프로그램」과 「시설공사 공고문 작성 프로그램」 오가기 (v3.141.0. 사용자가 고른 것: 양탄자 지니, 흔들수록 커지는 램프, 지니 영화 대사)
 * 두 프로그램이 이 파일을 함께 씀. 적격심사는 build.py가 화면에 넣고, 공고문 작성 프로그램과 첫 페이지는 공개 저장소의 genie/genie.js를 씀(고치면 두 곳 모두 올릴 것).
 * - 처음: 커서를 올리면 덜그럭거리고 Zzz. 마구 흔들면(약 5초) 램프가 커지며 한마디씩 하다가 지니가 나와 태워 감. 누르기만 하면 버티다가 여러 번 두드리면 나옴.
 * - 깨운 뒤(기기마다 localStorage qe.gn): 램프는 가만히 있고, 누르거나 1.5초 안에 3번 문지르면 묻지 않고 바로 이동. 저장하지 않은 내용이 있을 때만 물음.
 * - 깨운 뒤 매시 정각·30분: 1분 동안 이따금 흔들리며 Zzz. 정각에 건드리면 짜증내며 시각을, 30분에는 스스로 잠깐 나와 조언(입력 중이거나 창이 떠 있으면 5분까지 미룸).
 * - 휴대폰(폭 600 이하, 마우스가 없는 기기)에서는 램프가 없음(사용자 2026-12-28).
 * 쓰는 법: QGENIE.setup({ here: 'pq'|'nt', show(), can(), bell(), quiet(), dirty(), save(), go(주소, 말 번호) }) 뒤에 맨 위 줄에 QGENIE.btn()을 넣음.
 *   show 램프를 보일 사람인지, can 지금 움직여도 되는지, bell 정각·30분 알림을 켰는지, quiet 누르지 않고도 이동할 수 있는지, dirty 저장하지 않은 내용이 있는지, save 저장(성공하면 true), go 이동.
 * 도착한 페이지는 QGENIE.arrive('pq'|'nt', 다 떴는지 알려 주는 함수). */
(function () {
  'use strict';
  const LOCAL = 0;   /* 확인용 아티팩트에서는 진짜로 이동하지 않음. build.py와 공개 저장소용 파일은 0 */
  const SITE = {
    pq: { n: '적격심사', url: 'https://bid-pq.github.io/', s: '지방계약법(행안부 예규) 반영', t: '시설공사 적격심사 프로그램', i: '<svg viewBox="5 2 54 60" width="40" height="36"><path d="M10 42L32 53V61L10 50z" fill="#8b94a0"/><path d="M54 42L32 53V61L54 50z" fill="#6f7884"/><path d="M32 31L54 42L32 53L10 42z" fill="#aeb6c0"/><path d="M10 28L32 39V47L10 36z" fill="#2459c4"/><path d="M54 28L32 39V47L54 36z" fill="#1a479f"/><path d="M32 17L54 28L32 39L10 28z" fill="#5d8df0"/><path d="M10 14L32 25V33L10 22z" fill="#e5ad0c"/><path d="M54 14L32 25V33L54 22z" fill="#c48f00"/><path d="M32 3L54 14L32 25L10 14z" fill="#ffcb2e"/><path d="M22 14.500L30 18L41 10" fill="none" stroke="#20242a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' },
    nt: { n: '공고문 작성', url: 'https://bid-pq.github.io/notice/', s: '지방계약법·행정안전부 예규 반영', t: '시설공사 공고문 작성 프로그램', i: '<svg viewBox="0 0 40 36" width="40" height="36"><path d="M2 10.500h29M12.500 10.500v4M6 10.500L29 4.500" fill="none" stroke="#9aa1aa" stroke-width="1.800"/><path d="M28 9.500L32 1l4 8.500z" fill="#f2d9b3"/><path d="M30.700 3.800L32 1l1.300 2.800z" fill="#59616c"/><rect x="28" y="9.500" width="8" height="18.500" fill="#ffcb2e"/><rect x="30.700" y="9.500" width="2.600" height="18.500" fill="#e0a81a"/><rect x="28" y="28" width="8" height="2.200" fill="#9aa1aa"/><rect x="28" y="30.200" width="8" height="3.800" fill="#cf2e1f"/><path d="M4 14h12.500l4.500 4.500v12h-17z" fill="#fff" stroke="#9aa1aa" stroke-width=".7"/><path d="M16.500 14v4.500h4.500z" fill="#c3c8ce"/><rect x="7" y="17.500" width="7" height="2.600" fill="#cf2e1f"/><rect x="7" y="22.200" width="11" height="2" fill="#2459c4"/><rect x="7" y="26" width="8" height="2" fill="#59616c"/><path d="M1 34.600h38" fill="none" stroke="#9aa1aa" stroke-width="2"/></svg>' }
  };
  /* ── 대사: {}는 가는 곳, {t}는 시각. 영화 대사는 그대로 옮기지 않고 비틀어 씀 ── */
  const SAY = {
    up: ['만 년 만의 손님이십니까?', '아이고, 목이야. 만 년을 구겨져 잤습니다.', '힘은 우주 최강, 집은 전용면적 0.02㎡입니다!', '더 세게! 뚜껑이 열립니다!'],
    out: '지난번 주인님보다 훨씬 젊으십니다!', ride: '저 같은 친구는 또 없을 겁니다. {} 프로그램까지 모시겠습니다.',
    stop: '소원이 세 개인데 흔들다 마십니까. 다시 자겠습니다.', knock: '혼잣말이나 할 거면 램프에 그냥 있겠습니다. 흔들어 주십시오.', dirty: '잠깐, 이 소원에는 빈틈이 있습니다. 저장하지 않은 내용이 있습니다.',
    quip: ['저를 믿으십니까? 그럼 양탄자를 꽉 잡으십시오.', '이번 이동은 소원으로 치지 않겠습니다.', '소원 규칙 하나, 적격심사 점수는 저도 못 고칩니다.', '아주 훌륭한 손님이십니다. 곧 도착합니다.'],   /* 첫째는 처음 탈 때 */
    hour: ['{t}입니다. 시각을 묻는 것도 소원으로 치겠습니다!', '{t}입니다. 저는 지니이지 뻐꾸기시계가 아닙니다!', '{t}입니다. 만 년을 채우려면 아직 멀었습니다. 깨우지 마십시오!'],
    at: { 9: '{t}입니다. 출근하셨으면 일을 하십시오. 저는 더 자겠습니다!', 12: '{t}입니다. 식사하러 가십시오. 저는 자겠습니다!', 18: '{t}입니다. 퇴근 안 하시고 왜 저를 깨우십니까!', 20: '{t}입니다. 야근은 혼자 하십시오!',
      11.5: '점심 메뉴를 정하실 시각입니다. 그 소원만은 저도 어렵습니다.', 13.5: '졸리실 시각입니다. 저도 그렇습니다. 일어나서 조금 걸으십시오.', 17.5: '퇴근 30분 전입니다. 책상보다 어깨부터 정리하십시오.', 20.5: '야근이 길어지셨습니다. 일어나서 어깨부터 펴십시오.' },
    adv: ['어깨를 펴십시오. 저는 만 년을 구겨져 잤더니 아직도 안 펴집니다.', '일어나서 기지개를 켜십시오. 저도 방금 켰습니다.', '20초만 먼 곳을 보십시오. 숫자는 도망가지 않습니다.', '물 한 잔 드십시오. 램프도 기름이 떨어지면 꺼집니다.', '턱을 당기십시오. 그러다 화면 속으로 들어가시겠습니다.', '다리를 꼬고 계십니까? 푸십시오. 그 자세는 제 전문입니다.', '손목을 돌리십시오. 램프는 그만 문지르셔도 됩니다.'],
    save: '저장부터 하십시오. 날아간 내용은 소원으로도 못 살립니다.'
  };
  /* ── 그림: 몸은 하나이고 팔·얼굴·모자만 바꿈 ── */
  const LAMP = '<path d="M51 23C57 13 64.500 19 61 27C59 32 53.500 32.500 49 32" fill="none" stroke="#c9702a" stroke-width="3.200" stroke-linecap="round"/><path d="M30 37h8l1.500 5h-11z" fill="#c9702a"/><path d="M25 41.500h18c2 0 3 2 3 4H22c0-2 1-4 3-4z" fill="#f2a23a"/><path d="M3 15C10 15.500 13 20 18 22.500C23 18.500 28 17.500 34 17.500C46 17.500 53 21.500 53 27C53 34 43 38.500 34 38.500C24 38.500 16 34 12 25.500C10 21.500 7 19.500 2.500 19Z" fill="#f2a23a"/><path d="M53 27C53 34 43 38.500 34 38.500C24 38.500 16 34 12 25.500C20 31.500 42 34 53 27Z" fill="#c9702a"/><path d="M25 18.500C27 11 41 11 43 18.500C37 16.800 31 16.800 25 18.500Z" fill="#f2a23a"/><path d="M25 18.500C31 16.800 37 16.800 43 18.500" fill="none" stroke="#c9702a" stroke-width="1.600"/><circle cx="34" cy="9.500" r="2.800" fill="#19a3a0"/><path d="M22 24.500C26 21.800 30 21 34 21" fill="none" stroke="#ffe2b0" stroke-width="2.200" stroke-linecap="round"/>', LSVG = '<svg viewBox="0 0 64 48" width="50" height="37.5" aria-hidden="true">' + LAMP + '</svg>';
  const FACE = {
    happy: '<path d="M154 80C158 74 166 74 170 80M188 80C192 74 200 74 204 80" fill="none" stroke="#20242a" stroke-width="4.500" stroke-linecap="round"/><path d="M164 94C170 104 188 104 194 94" fill="none" stroke="#20242a" stroke-width="4.500" stroke-linecap="round"/>',
    wow: '<circle cx="162" cy="79" r="8" fill="#fff"/><circle cx="196" cy="79" r="8" fill="#fff"/><circle cx="162" cy="80" r="4.500" fill="#20242a"/><circle cx="196" cy="80" r="4.500" fill="#20242a"/><ellipse cx="179" cy="100" rx="8" ry="9" fill="#20242a"/><path d="M174 104a6 4 0 0 1 10 0z" fill="#e0574a"/>',
    wink: '<path d="M154 80C158 74 166 74 170 80M187 76L200 80L187 84" fill="none" stroke="#20242a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M162 92C168 110 190 110 196 92Z" fill="#20242a"/><path d="M171 102C176 98 183 98 187 102C182 106 176 106 171 102Z" fill="#e0574a"/>',
    grump: '<path d="M151 77L171 86M207 77L187 86" fill="none" stroke="#20242a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M155 91h13M190 91h13" fill="none" stroke="#20242a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M163 105C167 99 171 99 175 105C179 111 183 111 187 105C190 100 193 100 196 104" fill="none" stroke="#20242a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>',
    stretch: '<path d="M152 84C157 90 166 90 171 84M187 84C192 90 201 90 206 84" fill="none" stroke="#20242a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="179" cy="104" rx="9" ry="10" fill="#20242a"/><path d="M173 109a7 5 0 0 1 12 0z" fill="#e0574a"/>',
    night: '<path d="M154 84C158 78 166 78 170 84M188 84C192 78 200 78 204 84" fill="none" stroke="#20242a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M164 97C170 107 188 107 194 97" fill="none" stroke="#20242a" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  const body = k => '<path d="M18 236C70 212 112 256 178 238C244 220 290 258 344 226L330 262C280 288 240 252 180 270C118 288 76 250 32 270Z" fill="#c8362b"/><path d="M32 238C76 224 116 262 178 246C242 230 288 262 328 242L322 254C284 272 240 242 180 259C118 276 78 240 40 258Z" fill="none" stroke="#ffcb2e" stroke-width="4"/><path d="M92 247l10 6-8 8-10-6zM176 250l12 3-7 9-12-3zM262 248l12 4-8 8-11-4z" fill="#ffcb2e"/><path d="M17 238l-13 8M21 247l-13 9M26 256l-12 10M31 266l-11 10M344 228l13 7M341 237l13 8M337 247l12 9M332 258l11 10" stroke="#ffcb2e" stroke-width="4" stroke-linecap="round"/><path d="M96 236C98 206 140 200 176 214C216 200 258 208 260 236C236 252 206 236 178 246C146 252 118 254 96 236Z" fill="#fff"/><path d="M178 246C206 236 236 252 260 236C259 222 249 213 234 209C232 226 206 226 178 246Z" fill="#d5dbe6"/><path d="M94 238c-12-2-18 4-14 12 10 4 22 2 28-4zM262 238c12-4 20 2 16 10-10 6-22 3-28-3z" fill="#22a7a3"/><path d="M132 128C122 150 134 180 144 214H212C222 180 234 150 224 128C206 116 150 116 132 128Z" fill="#22a7a3"/><path d="M132 128C122 150 134 180 144 214H164C158 180 152 150 154 120C144 121 137 124 132 128ZM224 128C234 150 222 180 212 214H192C198 180 204 150 202 120C212 121 219 124 224 128Z" fill="#5b2a86"/><path d="M142 202H214L211 220H145Z" fill="#ffcb2e"/>' + (k === 'stretch' ? '<path d="M136 142C96 146 70 118 72 72" fill="none" stroke="#22a7a3" stroke-width="24" stroke-linecap="round"/><path d="M220 142C262 146 288 118 286 72" fill="none" stroke="#157a7c" stroke-width="24" stroke-linecap="round"/><path d="M69 98l12-4M289 98l-12-4" stroke="#ffcb2e" stroke-width="16"/>' : '<path d="M130 140C98 156 108 190 150 182L200 170" fill="none" stroke="#22a7a3" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="M226 140C258 156 246 194 204 184L160 170" fill="none" stroke="#157a7c" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="M138 181l16-3M218 184l-14-2" stroke="#ffcb2e" stroke-width="25"/>') + '<path d="M164 104h28v18c-8 8-20 8-28 0z" fill="#157a7c"/><path d="M140 66C138 100 152 118 178 118C204 118 218 100 216 66Z" fill="#22a7a3"/><path d="M216 66C218 100 204 118 178 118C198 110 206 92 204 66Z" fill="#157a7c" opacity=".6"/>' + FACE[k] + '<path d="M172 116C174 126 177 130 179 133C181 130 184 126 185 116Z" fill="#20242a"/>' + (/^(grump|stretch|night)$/.test(k) ? '<path d="M134 60C132 26 168 2 214 12C246 20 262 48 262 78C250 62 236 52 222 50L222 60Z" fill="#4a80ea"/><path d="M150 26C166 40 176 48 180 60M186 11C200 24 208 40 210 58M222 14C232 26 238 40 240 58" fill="none" stroke="#ffcb2e" stroke-width="7"/><circle cx="263" cy="84" r="12" fill="#fff"/><path d="M130 58C152 48 204 48 226 58V70C204 62 152 62 130 70Z" fill="#fff"/>' : '<path d="M132 62C124 34 150 14 178 14C206 14 232 34 224 62C200 74 156 74 132 62Z" fill="#fff"/><path d="M134 52C160 58 192 44 206 22M142 66C176 68 212 54 224 38" fill="none" stroke="#cdd5e2" stroke-width="5" stroke-linecap="round"/><path d="M178 34C166 20 172 4 190 0C188 12 192 22 184 34Z" fill="#c8362b"/><circle cx="180" cy="38" r="8" fill="#ffcb2e"/>');
  const css = document.createElement('style'), R = document.documentElement, FF = '"IBM Plex Sans KR","Noto Sans KR","Malgun Gothic",sans-serif';
  css.textContent = '.glb.glb.glb.glb{display:inline-flex;flex:none;align-items:center;justify-content:center;width:62px;min-width:0;height:48px;min-height:0;margin:0;padding:0;border:0;border-radius:8px;background:none!important;box-shadow:none;color:inherit;cursor:pointer;position:relative;transition:none}'
    + '.glb svg{display:block;flex:none;width:50px!important;height:37.5px!important;overflow:visible}.glb i{position:absolute;left:4px;top:14px;font:700 14px/1 ' + FF + ';opacity:0;pointer-events:none}.glb i:nth-of-type(2){animation-delay:-.5s!important}.glb i:nth-of-type(3){animation-delay:-1s!important}'
    + 'html.gnZ .glb svg{animation:gnw 5s linear infinite}html:not(.gnM) .glb:hover svg{animation:gnh .14s linear infinite alternate}html.gnZ .glb i,html:not(.gnM) .glb:hover i{animation:gnz 1.5s linear infinite}html.gnA .glb svg,html.gnA .glb i{visibility:hidden}'
    + '@keyframes gnh{from{transform:scale(1.06) rotate(-7deg)}to{transform:scale(1.06) rotate(7deg)}}@keyframes gnz{from{opacity:1;transform:none}to{opacity:0;transform:translate(-34px,14px) scale(1.7)}}@keyframes gnw{0%,46%,100%{transform:none}' + Array.from({ length: 16 }, (_, i) => (i + 1) * 2.7 + '%{transform:scale(1.06) rotate(' + (i % 2 ? 8 : -8) + 'deg)}').join('') + '}'
    + '@media(max-width:600px),(hover:none){.glb.glb.glb.glb{display:none!important}}'
    + '#gnO{position:fixed;inset:0;z-index:2147483100;overflow:hidden;color-scheme:light;color:#20242a;font-family:' + FF + ';word-break:keep-all;outline:0;pointer-events:none}#gnO.in,#gnO .bb,#gnO .gnS{pointer-events:auto}#gnO canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}'
    + '.gnS{position:absolute;inset:0;background:#f3f4f6;color:#20232a;font-family:' + FF + ';word-break:keep-all}.gnS .h{display:flex;align-items:center;gap:12px;height:64px;box-sizing:border-box;padding:0 18px;background:#20242a;color:#fff;font:600 16px/1.25 ' + FF + '}.gnS .h svg{flex:none}.gnS .h small{display:block;font-size:12.5px;opacity:.85}'
    + '.gnS .m{position:absolute;inset:64px 0 12%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;text-align:center}.gnS .m svg{width:240px;height:200px;margin-bottom:10px;animation:gnf 1.1s ease-in-out infinite alternate}@keyframes gnf{to{transform:translateY(-12px)}}.gnS .m b{font-size:23px;font-weight:600;line-height:1.45}.gnS .m p{margin:8px 0 0;font-size:16px;line-height:1.5}.gnS .m div{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:18px}'
    + '#gnO .bb{position:absolute;box-sizing:border-box;background:#fff;border-radius:20px;padding:18px 22px;box-shadow:0 8px 30px rgba(0,0,0,.28);animation:gnp .22s cubic-bezier(.2,1.6,.5,1)}@keyframes gnp{from{transform:scale(.6);opacity:0}}#gnO .bb::after{content:"";position:absolute;border:10px solid transparent}#gnO .bb.r{transform-origin:100% 40%}#gnO .bb.r::after{right:-10px;top:44px;border-left-color:#fff;border-right:0}#gnO .bb.u{transform-origin:50% 0}#gnO .bb.u::after{top:-10px;left:calc(var(--x,50%) - 10px);border-bottom-color:#fff;border-top:0}'
    + '#gnO .bb p{margin:0;font-size:20px;font-weight:600;line-height:1.45;text-wrap:balance;white-space:pre-line}#gnO .bb.u p{font-size:23px}#gnO .bb div{display:grid;gap:8px;margin-top:14px}'
    + '#gnO button,#gnO a.k{display:block;box-sizing:border-box;min-height:46px;margin:0;padding:8px 16px;border:1px solid #c6cad0;border-radius:6px;background:#fff;color:#20242a;box-shadow:none;font:400 17px/1.6 ' + FF + ';text-align:left;text-decoration:none;cursor:pointer}#gnO .bb button:hover{background:#fff4cf;border-color:#20242a}#gnO button.p,#gnO a.k{background:#20242a;border-color:#20242a;color:#fff;font-weight:600}#gnO .bb button.p:hover{background:#3a4049}#gnO .bb button.x{justify-self:start;border:0;background:none;min-height:34px;padding:3px 0;color:#5b626c;font-size:16px;text-decoration:underline;text-underline-offset:4px}#gnO :focus-visible{outline:3px solid #2459c4;outline-offset:2px}'
    + '@media(prefers-reduced-motion:reduce){.glb svg,.glb i,.gnS svg,#gnO .bb{animation:none!important}}';
  document.head.appendChild(css);

  /* ── 상태 ── */
  const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b === undefined ? 1 : b, Math.max(a || 0, x)), seg = (x, a, b) => clamp((x - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k, out = x => 1 - Math.pow(1 - x, 3), io = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, back = x => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);
  const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }, still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const mem = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { /* 저장이 막힌 창 */ } return null; };
  let O = null, el = null, cv, g, S = null, W = 0, H = 0, D = 0, u = 1, LX = 0, LY = 0;
  let ph = 'idle', t = 0, clock = 0, last = 0, raf = 0, face = 'happy', from = [0, 0], at = [0, 0], size = 1, box = null, after = null, T = [], light = 0, adv = 0, foc = null;   /* ph: idle, out(나옴), hold(떠 있음), wait(저장 중), back(들어감), fly(태워 감), end(다 넘어감). light: 작은 지니(뒤 화면을 막지 않음) */
  let E = 0, ang = 0, vel = 0, said = -1, saidAt = 0, bits = [], words = [], wn = 0, rest = 0, bang = -1, dim = 0, keep = 0, clicked = 0;   /* E: 처음 흔든 정도(0~1) */
  let met = mem('qe.gn') === '1', bell = 0, hr = 0, due = 0, lastKey = 0, lastPtr = 0, lastAdv = '', hn = 0, an = Math.floor(Math.random() * SAY.adv.length);
  if (met) R.classList.add('gnM');
  const other = () => SITE[O.here === 'pq' ? 'nt' : 'pq'], tx = s => s.replace('{}', other().n), nice = s => s.replace(/([.!?]) (?=\S)/g, '$1\n').replace(/([만천]) 년/g, '$1\u00a0년'), read = s => 700 + s.length * 48;
  const lamp = () => { const L = [...document.querySelectorAll('.glb')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.bottom > 8 && !e.closest('[inert]'); }); return L.find(e => e.closest('#flash')) || L[0] || null; };   /* 간편 심사(#flash)는 상세 심사 위에 겹쳐 있어 앞에 있는 것을 고름 */
  const free = () => !!O && O.show() && O.can() && !document.querySelector('dialog[open]');
  const tip = () => met ? '누르면 ' + other().n + ' 프로그램으로 이동합니다.' : other().n + ' 프로그램으로 가는 램프입니다. 흔들어 보십시오.';
  const btn = () => O && O.show() ? '<button type="button" class="glb" aria-label="' + other().n + ' 프로그램으로 이동" title="' + tip() + '">' + LSVG + '<i aria-hidden="true">Z</i><i aria-hidden="true">z</i><i aria-hidden="true">z</i></button>' : '';
  function meet() { if (met) return; met = true; mem('qe.gn', '1'); R.classList.add('gnM'); if (O) document.querySelectorAll('.glb').forEach(e => { e.title = tip(); }); }
  const later = (f, ms) => T.push(setTimeout(f, ms));
  const paper = (k, m, q) => { const x = SITE[k], e = document.createElement('div'); e.className = 'gnS'; e.innerHTML = '<div class="h">' + x.i + '<span><small>' + x.s + '</small>' + x.t + '</span></div><div class="m" role="status"><svg viewBox="0 0 360 300" aria-hidden="true">' + body('happy') + '</svg><b>' + q + '</b><p>' + m + '</p></div>'; return e; };

  /* ── 그리기 ── */
  const IMG = {}, img = (k, s, w, h) => { if (!IMG[k]) { IMG[k] = new Image(); IMG[k].src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w * 2 + '" height="' + h * 2 + '" viewBox="0 0 ' + w + ' ' + h + '">' + s + '</svg>'); } return IMG[k]; };
  const load = () => { Object.keys(FACE).forEach(k => img(k, body(k), 360, 300)); img('lamp', LAMP, 64, 48); };
  const circ = (x, y, r, c) => { if (r > 0) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } };
  const star = (x, y, r, c, a) => { if (r <= 0) return; g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const b = a + i * TAU / 8, q = i % 2 ? r * .3 : r; g.lineTo(x + Math.cos(b) * q, y + Math.sin(b) * q); } g.fill(); };
  const pic = (i, x, y, w, h, k, r) => { if (k <= 0 || !i.complete) return; g.save(); g.translate(x, y); g.rotate(r); g.scale(k, k); g.drawImage(i, -w / 2, -h / 2, w, h); g.restore(); };
  const word = (s, x, y, z, r, c, k) => { g.save(); g.translate(x, y); g.rotate(r); if (k) g.scale(k, k); g.font = z + 'px "Black Han Sans",' + FF; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = z * .14 + 3; g.strokeStyle = '#20242a'; g.strokeText(s, 0, 0); g.fillStyle = c; g.fillText(s, 0, 0); g.restore(); };
  function measure() {
    const L = lamp(), r = L && L.getBoundingClientRect(); W = innerWidth; H = innerHeight; LX = r ? r.left + r.width / 2 : W - 43; LY = r ? r.top + r.height / 2 : -30; u = clamp(Math.min(W / 1440, H / 810), .62, 1.3);
    const d = Math.min(2, devicePixelRatio || 1), w = Math.round(W * d), h = Math.round(H * d); if (cv.width !== w || cv.height !== h || D !== d) { D = d; cv.width = w; cv.height = h; }
  }
  const lampAt = () => { const k = io(clamp(E * 1.25)), v = clamp(H / 810, .6, 1); return [mix(LX, W - 150 * v, k), mix(LY, 176 * v, k), mix(1, 4.4 * v, k)]; }, spout = () => { const [x, y, k] = lampAt(); return [x - 23 * k, y - 5 * k]; };
  function draw() {
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); if (dim > .01) { g.fillStyle = 'rgba(20,22,28,' + dim + ')'; g.fillRect(0, 0, W, H); }
    if (!(ph === 'fly' && t > 200)) {   /* 램프 */
      const [x, y, k] = lampAt();
      if (E > .02) { const r = 60 * k * (.7 + E * .5), q = g.createRadialGradient(x, y, 4, x, y, r); q.addColorStop(0, 'rgba(255,203,46,' + (.25 + E * .6) + ')'); q.addColorStop(1, 'rgba(255,203,46,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
      if (E > .55) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + clock / 900, r0 = 34 * k, r1 = r0 + (E - .5) * 34 * k * (.7 + rnd(i) * .6); g.strokeStyle = i % 2 ? '#ffcb2e' : '#fff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0 * .8); g.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1 * .8); g.stroke(); }
      pic(img('lamp', LAMP, 64, 48), x + ang * 14 * k, y, 50, 37.5, k, ang + E * .09 * Math.sin(clock / 22));
    }
    bits = bits.filter(b => clock - b.t < b.d); for (const b of bits) { const q = (clock - b.t) / b.d, x = b.x + b.vx * q, y = b.y + b.vy * q + 60 * q * q; if (b.s) star(x, y, b.r * (1 - q), b.c, q * 4); else circ(x, y, b.r * (.4 + q) * (1 - q) * 1.8, b.c); }
    words = words.filter(w => clock - w.t < 620); for (const w of words) { const q = (clock - w.t) / 620; g.globalAlpha = 1 - q * q * q; word(w.s, w.x + w.vx * q, w.y - 26 * q, w.z, w.r, w.c); g.globalAlpha = 1; }
    if (bang >= 0) {   /* 짠! */
      const q = clock - bang, k = back(seg(q, 0, 220)) * (1 - io(seg(q, 760, 980))) * u;
      if (k > 0) { g.save(); g.translate(at[0], at[1] - 10 * u); g.scale(k, k); g.rotate(clock / 4000); g.fillStyle = '#ffcb2e'; g.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, r = i % 2 ? 215 : 300 + rnd(i) * 40; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * .86); } g.closePath(); g.fill(); g.restore(); word('짠!', at[0] + 205 * u, at[1] - 150 * u, 120, .14, '#e23b2e', k); } else if (q > 980) bang = -1;
    }
    if (ph === 'idle' || ph === 'end') return;
    const UP = 240, e = ph === 'out' || ph === 'back' ? seg(t, 0, 520) : 1, f = out(e), up = ph === 'fly' ? io(seg(t, 0, UP)) : 0, fly = ph === 'fly' ? seg(t, UP, UP + 700) : 0, wv = Math.sin(clock / 120) * 8 * size, X1 = W + 250 * u, z = mix(size, .98 * u, up);
    const X = fly > 0 ? mix(X1, -330 * u, Math.pow(fly, 1.25)) : mix(mix(from[0], at[0], f), X1, up), Y = mix(from[1], at[1] + wv, f) + up * 90 * u + Math.sin(fly * Math.PI * 1.6) * 60 * u;
    if (fly > 0 && S) {   /* 양탄자가 지나간 자리부터 다음 프로그램이 보임 */
      const ex = y => X + (150 + Math.sin(y / 95 + clock / 90) * 34 + Math.sin(y / 41 - clock / 70) * 12) * u, P = []; for (let y = 0; y <= H + 10; y += 10) P.push(ex(y).toFixed(1) + 'px ' + y + 'px');
      S.style.clipPath = fly >= 1 ? 'none' : 'polygon(' + W + 'px 0px,' + P.join(',') + ',' + W + 'px ' + (H + 10) + 'px)';
      if (fly < 1) for (let i = 0, y = 0; y < H + 20; i++, y += 18 * u) { const o = rnd(i) * 170 * (.3 + fly) * u, r = (1 - rnd(i) * .6) * 30 * u; if (i % 3) circ(ex(y) + o * .5, y, r, i % 2 ? '#fff' : '#ffe9a8'); else star(ex(y) + o, y, r * .9, i % 2 ? '#ffcb2e' : '#22a7a3', clock / 200 + i); }
    }
    if (ph === 'out' && e < 1) for (let i = 0; i < 14; i++) { const q = seg(t, i * 18, 380 + i * 18); if (q > 0 && q < 1) circ(from[0] - q * (30 + rnd(i) * 230) * size, from[1] + q * rnd(i + 5) * 250 * size, 34 * size * Math.sin(q * Math.PI), i % 2 ? '#ffe2b0' : '#fff'); }
    if (e >= 1 && up < 1 && !light) for (let i = 0; i < 6; i++) { const q = (clock / 500 + i / 6) % 1; star(X + (190 + q * 60) * u, Y + (50 + rnd(i) * 60) * u, 11 * u * (1 - q), '#ffcb2e', q * 3); }
    if (fly < 1) pic(img(face, body(face), 360, 300), X, Y, 360, 300, back(e) * z, up * -.12 + (fly > 0 ? .2 - .1 * fly : 0) + (1 - e) * .6);
  }
  const wake = () => { if (!el) mount(); if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  function mount() { el = document.createElement('div'); el.id = 'gnO'; el.tabIndex = -1; cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.appendChild(cv); g = cv.getContext('2d'); D = 0; document.body.appendChild(el); measure(); draw(); R.classList.add('gnA'); }
  function close() {   /* 모두 걷고 원래 화면으로 */
    T.forEach(clearTimeout); T = []; if (raf) cancelAnimationFrame(raf); raf = 0; if (el) el.remove(); el = S = box = after = null; R.classList.remove('gnA'); ph = 'idle'; t = E = ang = vel = dim = keep = light = adv = 0; said = -1; bang = -1; bits = []; words = [];
    const f = foc; foc = null; if (f && f.isConnected && f !== document.body) f.focus({ preventScroll: true });
  }
  function loop(now) {
    const d = Math.min(50, Math.max(0, now - last)), R0 = still(); raf = 0; last = now; clock += d; measure();
    const dt = ph === 'idle' ? .72 * io(clamp(E * 1.3)) : !light && (ph === 'out' || ph === 'hold' || ph === 'wait') ? .55 : 0; dim += (dt - dim) * (R0 ? 1 : Math.min(1, d / 130));
    if (ph === 'out') { t += d; if (t >= 560 || R0) { t = 560; ph = 'hold'; const f = after; after = null; if (f) f(); } }
    else if (ph === 'back') { t -= d * 1.5; if (t <= 0 || R0) { close(); return; } }
    else if (ph === 'fly') { t += d; if (t >= 960 || R0) { ph = 'end'; S.style.clipPath = 'none'; land(); return; } }
    if (ph === 'idle') { vel += (-ang * .012 - vel * .10) * d / 16 * 1.6; ang = clamp(ang + vel * d / 16, -.75, .75); if (E > 0) { rest += d; if (rest > 420) E = Math.max(0, E - d / (E > .3 ? 2600 : 1500)); voice(); seat(); } else if (box && clock >= keep) { hush(); said = -1; } }
    else { ang *= .9; E = Math.max(0, E - d / 420); }
    if (!el) return; el.classList.toggle('in', ph === 'idle' ? E > .1 : !light && ph !== 'wait' && ph !== 'back');
    if (ph === 'idle' && !E && !box && Math.abs(ang) < .01 && Math.abs(vel) < .002 && !bits.length && !words.length && dim < .01) { close(); return; }
    draw(); raf = requestAnimationFrame(loop);
  }

  /* ── 말풍선 ── */
  function hush() { if (box) { box.remove(); box = null; } }
  function talk(text, opts, dir, soft) {   /* opts: [글, 하는 일, 종류]. soft: 초점을 가져오지 않음 */
    hush(); const b = document.createElement('div'), p = document.createElement('p'); b.className = 'bb ' + dir; p.textContent = nice(text); b.appendChild(p); b.setAttribute('role', opts && !soft ? 'alertdialog' : 'status');
    if (opts) { b.setAttribute('aria-label', '지니'); const q = document.createElement('div'); for (const [n, f, c] of opts) { const x = document.createElement('button'); x.type = 'button'; x.textContent = n; x.className = c || ''; x.onclick = f; q.appendChild(x); } b.appendChild(q); }
    el.appendChild(b); box = b; seat(); if (opts && !soft) b.querySelector('button').focus({ preventScroll: true });
  }
  function seat() {
    if (!box) return; const b = box.style;
    if (box.classList.contains('u')) { const [x, y, k] = lampAt(), w = Math.min(390, W - 24), r = clamp(W - x - w / 2, 12, W); b.width = w + 'px'; b.right = r + 'px'; b.top = y + 26 * k + 22 + 'px'; b.setProperty('--x', clamp(x - (W - r - w), 26, w - 26) + 'px'); return; }
    const edge = at[0] - 180 * size - 18, w = Math.min(light ? 468 : 430, edge - 12); box.classList.toggle('r', w >= 250); if (w >= 250) { b.width = w + 'px'; b.right = W - edge + 'px'; b.top = Math.max(72, at[1] - 122 * size) + 'px'; } else { b.width = Math.min(440, W - 24) + 'px'; b.right = '12px'; b.top = at[1] + 160 * size + 'px'; }
  }

  /* ── 지니가 나오고, 태워 가고, 들어감 ── */
  function come(f, src, to, fc, small) { hush(); light = small ? 1 : 0; if (!el) mount(); else measure(); from = src || spout(); at = to || [W - 330 * u, 285 * u]; size = small ? .6 : .98 * u; face = fc || 'happy'; t = 0; ph = 'out'; after = f; if (!small) { foc = foc || document.activeElement; el.focus({ preventScroll: true }); } wake(); }
  function leave() { T.forEach(clearTimeout); T = []; hush(); adv = 0; from = spout(); t = 520; ph = 'back'; wake(); }
  function ride() { light = adv = 0; T.forEach(clearTimeout); T = []; if (!O.dirty()) { go(); return; } face = 'wow'; if (!foc) foc = document.activeElement; talk(tx(SAY.dirty), [['저장하고 출발', () => keepGo(), 'p'], ['저장하지 않고 출발', () => { clicked = Date.now(); go(); }], ['안 가겠습니다', leave, 'x']], 'r'); }
  async function keepGo() { const e = el; ph = 'wait'; box.hidden = true; box.style.display = 'none'; let ok = false; try { ok = await O.save(); } catch (x) { /* 저장 실패 안내는 프로그램이 함 */ } if (el !== e || ph !== 'wait') return; if (ok) { clicked = Date.now(); go(); } else { foc = null; leave(); } }
  let qi = 0;
  function go() { hush(); qi = met ? 1 + (+mem('qe.gnq') || 0) % 3 : 0; if (met) mem('qe.gnq', String(qi % 3)); S = paper(O.here === 'pq' ? 'nt' : 'pq', other().n + ' 프로그램을 여는 중입니다.', SAY.quip[qi]); S.style.clipPath = 'inset(0 0 0 100%)'; el.insertBefore(S, cv); ph = 'fly'; t = 0; el.classList.add('in'); wake(); }
  function land() {   /* 다 넘어감: 진짜로 이동. 이동하지 못하면(막힌 창, 확인용 화면) 눌러서 가거나 돌아올 수 있게 함 */
    const s = S, x = other(); cv.remove(); meet(); const more = (m, a) => { if (S !== s) return; const p = s.querySelector('.m'); p.querySelector('p').textContent = m; const q = document.createElement('div'); q.innerHTML = (a ? '<a class="k" target="_top" href="' + x.url + '">' + x.n + ' 프로그램 열기</a>' : '') + '<button type="button">돌아가기</button>'; q.querySelector('button').onclick = close; p.appendChild(q); q.firstChild.focus({ preventScroll: true }); };
    if (LOCAL) { more('확인용 화면이라 여기까지만 움직입니다. 실제 프로그램에서는 ' + x.n + ' 프로그램이 열립니다.', 0); return; }
    if (!O.quiet() && Date.now() - clicked > 4000) { more('아래 단추를 누르면 ' + x.n + ' 프로그램이 열립니다.', 1); return; }
    try { sessionStorage.setItem('qe.genie', (O.here === 'pq' ? 'nt' : 'pq') + Date.now() + ':' + qi); } catch (e) { /* 저장이 막힌 창 */ }
    try { O.go(x.url, qi); } catch (e) { /* 아래 단추로 */ }
    setTimeout(() => more('화면이 바뀌지 않으면 아래 단추를 누르십시오.', 1), 6000);
  }

  /* ── 처음: 흔들수록 커지는 램프 ── */
  const AT = [.07, .3, .55, .8];
  function voice(txt) {
    let i = -1; AT.forEach((l, k) => { if (E >= l) i = k; }); if (!txt && clock < keep) return; if (!txt && E < .02 && box) { hush(); said = -1; return; } if (!txt && (i === said || i < said && rest < 900)) return;
    if (!txt && i < said) { said = -2; keep = clock + 2300; talk(SAY.stop, null, 'u'); return; }
    if (said === -2 && !txt && rest > 300) return; said = said === -2 ? i : Math.max(i, said); if (!txt && i < 0) return; if (txt) keep = clock + 2600; else saidAt = clock; talk(txt || SAY.up[i], null, 'u');
  }
  function shake(n, dir) {
    if (ph !== 'idle') return; if (!el) mount(); rest = 0; if (said >= 0 && clock - saidAt < 600 + SAY.up[said].length * 28) n = Math.min(n, Math.max(0, (AT[said + 1] || 1) - .005 - E));   /* 한마디를 읽을 동안은 다음 말로 넘어가지 않음 */
    E = Math.min(1, E + n); vel += dir * (.02 + n * 1.6); const [x, y, k] = lampAt(), s = spout();
    if (bits.length < 60) { bits.push({ t: clock, d: 520, x: s[0], y: s[1], vx: -40 - Math.random() * 45 * k, vy: -30 - Math.random() * 60, r: 5 + 5 * k * Math.random(), c: Math.random() > .5 ? '#fff' : '#ffe2b0' }); if (E > .4) bits.push({ t: clock, d: 600, s: 1, x: x + (Math.random() - .5) * 60 * k, y: y - 10 * k, vx: (Math.random() - .5) * 320, vy: -80 - Math.random() * 120, r: 8 + 12 * Math.random(), c: Math.random() > .5 ? '#ffcb2e' : '#22a7a3' }); }
    if (E > .16 && (!words.length || clock - words[words.length - 1].t > 230)) { const i = wn++, l = i % 2 ? 1 : -1; words.push({ t: clock, s: (E < .45 ? ['덜그럭', '달그락'] : E < .75 ? ['덜컹덜컹', '덜컹'] : ['우당탕', '쿵쾅'])[i % 2], x: clamp(x + l * 40 * k, 90, W - 80), y: y - 6 * k + 10, vx: l * 30, r: l * .14, z: 24 + E * 26, c: i % 2 ? '#fff' : '#ffcb2e' }); }
    voice(); if (E >= 1) burst(); wake();
  }
  function burst() {
    const s = spout(), a = SAY.out, b = tx(SAY.ride); hush(); said = -1; words = []; bang = clock; for (let i = 0; i < 26; i++) { const q = i / 26 * TAU; bits.push({ t: clock, d: 800, s: i % 2, x: s[0], y: s[1], vx: Math.cos(q) * (180 + rnd(i) * 260), vy: Math.sin(q) * (140 + rnd(i) * 200), r: 14 + rnd(i) * 16, c: ['#ffcb2e', '#fff', '#22a7a3', '#c8362b'][i % 4] }); }
    come(() => { face = 'wink'; talk(a, null, 'r'); later(() => { if (ph !== 'hold') return; face = 'happy'; talk(b, null, 'r'); later(() => { if (ph === 'hold') ride(); }, read(b)); }, read(a)); }, s, [Math.max(200 * u, W - 590 * u), 330 * u], 'wow');
  }
  function knock() { if (!el) mount(); shake(E < .02 ? .13 : .17, Math.random() > .5 ? 1 : -1); rest = -900; if (ph === 'idle' && E < .26 && clock > keep - 1400) { said = 0; voice(SAY.knock); } }

  /* ── 깨운 뒤 매시 정각·30분 ── */
  const clockName = h => { const n = Math.floor(h); return (n === 12 ? '낮 12시' : n === 0 ? '밤 12시' : n < 12 ? '오전 ' + n + '시' : '오후 ' + (n - 12) + '시') + (h % 1 ? ' 30분' : ''); }, SM = () => [W - 208, 178];
  function hush30() { bell = 0; R.classList.remove('gnZ'); }
  function chime(h) { if (!O || !met || !O.show() || !O.bell() || !lamp()) return; hr = h; bell = Date.now() + 60000; due = h % 1 ? Date.now() + 2600 : 0; R.classList.add('gnZ'); }
  function tell() { hush30(); const m = (SAY.at[hr] || SAY.hour[hn++ % 3]).replace('{t}', clockName(hr)); if (!el) mount(); come(() => { talk(m, null, 'r', 1); later(() => { if (ph === 'hold') leave(); }, read(m) + 500); }, null, SM(), 'grump', 1); }
  function advise() {
    hush30(); due = 0; const m = O.dirty() && lastAdv !== SAY.save ? SAY.save : SAY.at[hr] && lastAdv !== SAY.at[hr] ? SAY.at[hr] : SAY.adv[an++ % SAY.adv.length]; lastAdv = m; if (!el) mount();
    come(() => { adv = 1; talk(m, [['알겠습니다', leave, 'x']], 'r', 1); [['night', 900], ['stretch', 1900], ['night', 3300], ['stretch', 4300], ['night', 5700]].forEach(([f, d]) => later(() => { if (adv) face = f; }, d)); later(() => { if (adv && ph === 'hold') leave(); }, 7000); }, null, SM(), 'stretch', 1);
  }
  let slot = Math.floor(Date.now() / 18e5);
  setInterval(() => {
    const n = Date.now(), s = Math.floor(n / 18e5); if (s !== slot) { slot = s; const d = new Date(); if (n % 18e5 < 6e4) chime(d.getHours() + (d.getMinutes() >= 30 ? .5 : 0)); }
    if (bell && (n > bell || !O.bell())) hush30();   /* 1분이 지났거나 그사이 알림을 껐을 때 */
    if (due && n >= due) { if (n > due + 3e5 || !O.bell()) due = 0; else if (ph === 'idle' && !el && !document.hidden && n - lastKey > 8000 && n - lastPtr > 1500 && free() && lamp()) advise(); }   /* 입력 중이거나 창이 떠 있으면 5분까지 미룸 */
  }, 1000);

  /* ── 누르기와 문지르기 ── */
  function open(byRub) {
    if (!lamp()) return; if (adv && ph === 'hold') { if (free()) ride(); return; }   /* 조언하는 동안 램프를 누르면 그대로 태워 감 */
    if (ph !== 'idle' || !free()) return; if (!met) { if (!byRub) knock(); return; } if (bell > Date.now() && O.bell()) { if (hr % 1) advise(); else tell(); return; } come(ride);
  }
  let side = 0, xs = [], px = null, pt = 0, rubbed = -1e9, onAt = -1e9, run = 0, turns = [];
  document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('.glb')) return; clicked = Date.now(); if (performance.now() - rubbed > 700) open(0); }, true);   /* 간편 심사가 누름을 밖으로 넘기지 않으므로 먼저 받음 */
  document.addEventListener('pointerdown', e => { lastPtr = Date.now(); if (!el || met || ph !== 'idle' || E < .1 || !e.target.closest || !e.target.closest('#gnO')) return; const [cx, cy, k] = lampAt(); if (Math.abs(e.clientX - cx) < 30 * k && Math.abs(e.clientY - cy) < 24 * k) { clicked = Date.now(); knock(); } }, true);
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || !O || ph !== 'idle' || !E && e.clientY > 110) { px = null; side = 0; xs = []; return; } const L = el ? 1 : lamp(); if (!L) return;
    if (!el) { const r = L.getBoundingClientRect(); LX = r.left + r.width / 2; LY = r.top + r.height / 2; W = innerWidth; H = innerHeight; }
    const now = performance.now(), M = e.getCoalescedEvents ? e.getCoalescedEvents() : [], [cx, cy, k] = lampAt();
    for (const c of M.length ? M : [e]) {
      const x = c.clientX, y = c.clientY;
      if (!met) {   /* 처음: 방향을 바꿀 때마다 그동안 움직인 만큼 셈. 램프 위를 지난 적이 없으면 세지 않음 */
        if (Math.abs(x - LX) < 31 && Math.abs(y - LY) < 28) onAt = now; const near = Math.abs(x - cx) < 90 + 40 * k && y < cy + 70 + 24 * k && (E > 0 || now - onAt < 450);
        if (near && px !== null) { const d = x - px; if (Math.abs(d) > .4) { if (d * run < 0) { if (Math.abs(run) > 14) { turns = turns.filter(q => now - q < 900); turns.push(now); if (turns.length > 2 && free()) shake(clamp(Math.abs(run) / 1900, .014, .07), Math.sign(d)); } run = d; } else run += d; } } px = near ? x : null; continue;
      }
      if (Math.abs(y - LY) > 34 || Math.abs(x - LX) > 120) { side = 0; xs = []; continue; } const s = x < LX - 7 ? -1 : x > LX + 7 ? 1 : 0; if (!s || s === side) continue;
      if (side) { xs = xs.filter(q => now - q < 1500); xs.push(now); if (xs.length >= 5) { xs = []; side = 0; rubbed = now; open(1); return; } } side = s;
    }
  }, { passive: true });
  addEventListener('keydown', e => {   /* 큰 지니가 떠 있는 동안에는 뒤 화면으로 글쇠가 가지 않게 */
    lastKey = Date.now(); if (!el || ph === 'idle' || ph === 'wait') return; if (e.key === 'Escape' && ph === 'hold') { if (!light) e.preventDefault(); leave(); } if (light) return;
    const B = [...el.querySelectorAll('button,a')].filter(b => b.getClientRects().length), i = B.indexOf(document.activeElement); if (e.key === 'Tab') { e.preventDefault(); if (B.length) B[(i + (e.shiftKey ? -1 : 1) + B.length) % B.length].focus(); } else if (i < 0) e.preventDefault(); e.stopPropagation();
  }, true);
  addEventListener('input', () => { lastKey = Date.now(); }, true);
  addEventListener('resize', () => { if (el && ph !== 'end' && ph !== 'idle') { measure(); if (light) at = SM(); seat(); } });
  addEventListener('pageshow', e => { if (e.persisted) close(); });   /* 뒤로 가기로 돌아왔을 때 */

  /* 도착한 쪽: 지니를 타고 왔으면 프로그램이 뜰 때까지 같은 화면을 이어서 보임 */
  function arrive(k, ready) {
    let m = null; try { m = /^(pq|nt)(\d+)(?::(\d))?$/.exec(sessionStorage.getItem('qe.genie') || ''); sessionStorage.removeItem('qe.genie'); } catch (e) { /* 저장이 막힌 창 */ }
    if (!m || m[1] !== k || Date.now() - m[2] > 30000) return false; meet(); const s = paper(k, SITE[k].n + ' 프로그램을 여는 중입니다.', SAY.quip[+m[3] || 0] || SAY.quip[0]), t0 = Date.now(); s.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;transition:opacity .25s'; (document.body || R).appendChild(s);
    const I = setInterval(() => { if (!ready() && Date.now() - t0 < 12000) return; clearInterval(I); s.style.opacity = 0; setTimeout(() => s.remove(), 300); }, 100); return true;
  }
  window.QGENIE = Object.freeze({ setup: o => { O = o; load(); }, btn, open, arrive, meet, chime, met: () => met, on: () => !!el });
})();
