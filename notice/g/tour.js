/* 프로그램 둘러보기: 도움말 안에서 화면 그림(shots/), 자막, 음성(media/)으로 소개한다. 그림과 음성, 테두리 자리는 만드는 프로그램이 적으니 SC를 손으로 고치지 말 것
   SC 장면: [그림, 테두리 [왼쪽, 위, 너비, 높이] 백분율, 제목, 길이(초), [[시작, 문장]…], 더 볼 것 [이름, 주소](있는 장면만)] */
(function () {
'use strict';
const SC = [
["home",0,"공고문 작성 프로그램",9.9,[[0.0,"안녕하세요."],[1.03,"시설공사 공고문 작성 프로그램을 소개합니다."],[4.29,"공사 정보를 넣으면, 지방계약 법령과 예규에 맞는 공고문을 만들어 드립니다."]]],
["home",[20.35,25.43,77.08,40.21],"공고 목록",8.7,[[0.0,"첫 화면은 공고 목록입니다."],[1.94,"쓰던 공고와 마친 공고가 모두 여기에 있습니다."],[5.14,"공사명을 누르면, 이어서 할 화면이 바로 열립니다."]]],
["org",[20.28,20.74,51.67,39.38],"처음에 한 번, 설정",10.4,[[0.0,"처음에는 설정을 한 번 보세요."],[1.97,"담당 부서와 전화번호, 서명하는 사람이 미리 채워져 있습니다."],[6.48,"맞는지 보고 고치면, 다음 공고부터 저절로 들어갑니다."]]],
["in",[20.28,20.74,51.67,39.38],"1단계, 공고 정보 입력",10.7,[[0.0,"공고문은 네 단계로 씁니다."],[1.92,"첫 단계는 공고 정보 입력입니다."],[4.15,"노란 칸을 채우면 됩니다."],[6.13,"공사명과 업종, 금액, 보험료를 설계서에서 옮겨 적습니다."]]],
["in",[74.17,17.28,25.83,82.72],"자동으로 정해지는 값",9.8,[[0.0,"금액과 공사 종류를 넣으면, 낙찰하한율과 지역제한, 공고기간이 오른쪽에 나옵니다."],[6.66,"제출 마감일도 공휴일을 빼고 계산해 줍니다."]]],
["doc",[20.28,37.47,51.67,62.53],"2단계, 공고문 편집",9.7,[[0.0,"두 번째는 공고문 편집입니다."],[2.12,"완성된 공고문을 읽어 보고, 고칠 문장을 누르면 그 자리에서 바로 고칩니다."],[7.73,"번호는 저절로 다시 매겨집니다."]]],
["doc",[74.17,17.28,25.83,82.72],"고친 내용",9.3,[[0.0,"오른쪽에는 꼭 들어가야 할 항목이 모두 있는지, 옛 규정이나 표현을 어떻게 고쳤는지 나옵니다."],[6.8,"마음에 들지 않으면 되돌릴 수 있습니다."]]],
["chk",[20.28,31.42,51.67,22.96],"3단계, 공고 전 점검",8.4,[[0.0,"세 번째는 공고 전 점검입니다."],[2.17,"빈칸과 맞지 않는 값은 프로그램이 찾아 줍니다."],[5.29,"담당자는 두 가지만 직접 보고 표시하면 됩니다."]]],
["sav",[20.28,34.57,10.52,5.43],"4단계, 공고문 저장",7.3,[[0.0,"점검을 마치면 한글 파일을 받습니다."],[2.55,"기관이 쓰던 서식 그대로 나오니, 결재 문서에 바로 붙일 수 있습니다."]]],
["pst",[60,27.59,14.44,5.93],"공고문 게시",11.0,[[0.0,"결재가 끝나면 공고문 게시로 갑니다."],[2.59,"공고번호를 넣어 파일을 받고, 나라장터에 올린 다음, 게시 완료를 누릅니다."],[8.22,"올린 공고와 내용이 같은지도 비교해 줍니다."]]],
["bat",[40.58,34.57,31.36,38.27],"일괄작성",7.3,[[0.0,"공사가 여러 건이면 일괄작성을 쓰세요."],[2.71,"엑셀에 한 줄씩 적어 올리면, 공고문을 한꺼번에 만듭니다."]]],
["tpl",[26.6,25.43,44.17,15.06],"틀 만들기",9.6,[[0.0,"우리 기관의 문장과 서식은 틀 만들기에서 정합니다."],[3.53,"금액과 업종을 바꿔 가며, 공고마다 어떤 문장이 들어가는지 미리 볼 수 있습니다."]]],
["law",[57.22,28.52,40.28,67.78],"법령정보",8.4,[[0.0,"기준이 궁금하면 법령정보를 여세요."],[2.53,"공고기간이나 지역제한 같은 주제를 고르면, 답과 근거 조문이 함께 나옵니다."]]],
["qg",[74.17,17.28,25.83,82.72],"퀵 가이드",7.0,[[0.0,"쓰다가 막히면 위쪽의 퀵 가이드를 누르세요."],[3.11,"지금 할 일을 옆에서 알려 주고, 누를 곳도 짚어 줍니다."]]],
["gj",[74.17,17.28,25.83,82.72],"공고문 길잡이",7.6,[[0.0,"그 옆의 공고문 길잡이에는, 항목마다 무엇을 어떻게 쓰는지와 그대로 옮겨 쓸 수 있는 문안이 있습니다."]]],
["ac",[21.94,9.88,67.22,45.99],"AI로 공고문 쓰기",9.4,[[0.0,"클로드나 제미나이 같은 AI에게 맡길 수도 있습니다."],[3.65,"엑셀에 정리한 공사 정보를 붙여 넣고, 공고문 작성해 줘, 라고 쓰면 됩니다."]]],
["ac",[10.83,57.59,67.22,32.74],"저장과 한글 파일",9.8,[[0.0,"문장과 계산은 이 프로그램이 하고, 공고 목록에 저장까지 합니다."],[4.89,"답에 나온 주소에서 공고문을 읽고 확인하면, 한글 파일을 받습니다."]]],
["ai",[20.28,41.48,63.06,7.9],"AI 연결하기",13.3,[[0.0,"연결은 처음에 한 번만 하면 됩니다."],[2.51,"도움말의 AI로 공고문 쓰기에서 주소를 복사해, 쓰는 AI의 커넥터에 추가하세요."],[9.26,"누를 곳은 AI 연결 설명서에 그림으로 나와 있습니다."]],["AI 연결 설명서 보기(PDF)","https://bid-pq.github.io/notice/g/ai.pdf"]],
["home",[74.17,8.77,5,8.01],"이제 시작해 보세요",12.5,[[0.0,"소개는 여기까지입니다."],[1.7,"따라 하기를 누르면 연습 공고로 처음부터 끝까지 해 볼 수 있습니다."],[6.43,"프로그램이 만든 공고문은 참고 자료이니, 올리기 전에 담당자가 꼭 확인해 주세요."]]]];
const svg = p => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, IC = { play: svg('<path d="M7 4.5l12 7.5-12 7.5z" fill="currentColor"/>'), pause: svg('<path d="M8 5v14M16 5v14" stroke-width="3"/>'), prev: svg('<path d="M18 5L9 12l9 7zM6 5v14"/>'), next: svg('<path d="M6 5l9 7-9 7zM18 5v14"/>'), on: svg('<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/>'), off: svg('<path d="M4 9v6h4l5 4V5L8 9zM17 9.5l5 5M22 9.5l-5 5"/>') };
const ALL = SC.reduce((a, x) => a + x[3], 0), T0 = SC.map((x, i) => SC.slice(0, i).reduce((a, y) => a + y[3], 0)), mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, pad = i => String(i).padStart(2, '0');
let box = null, n = 0, go = false, mute = false, au = null, url = {}, t = 0, t1 = 0, raf = 0, tok = 0, end = false;
const $ = s => box && box.querySelector(s);
/* 음성 파일을 미리 읽어 둔다. 못 읽으면 자막만 시간에 맞춰 넘긴다 */
const load = i => url[i] = url[i] || fetch(`media/t${pad(i)}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => URL.createObjectURL(new Blob([b], { type: 'audio/mpeg' }))).catch(() => { delete url[i]; return ''; });
const now = () => au && !au.error ? au.currentTime : t + (go ? (performance.now() - t1) / 1000 : 0);
function shell(e) {
  box = e; e.innerHTML = `<div class="twv"><div class="tvp"><img alt="" width="1440" height="810"><span class="tvr" aria-hidden="true"></span><button type="button" class="tvb" data-tv="play"><i>${IC.play}</i><b>소개 보기</b><small>${mmss(ALL)}, 소리가 나옵니다</small></button></div><div class="tvl" role="group" aria-label="장면 고르기">${SC.map((x, i) => `<button type="button" data-tv="to" data-v="${i}" title="${x[2]}" aria-label="${i + 1}번째 장면, ${x[2]}" style="flex:${x[3]}"><i></i></button>`).join('')}</div><div class="tvc"><button type="button" class="btn" data-tv="prev" aria-label="앞 장면">${IC.prev}</button><button type="button" class="btn k" data-tv="play"></button><button type="button" class="btn" data-tv="next" aria-label="다음 장면">${IC.next}</button><span class="tvt"></span><span class="tvm" hidden><a class="btn" target="_blank" rel="noopener"></a></span><button type="button" class="btn" data-tv="mute"></button></div><h2></h2><p class="tvs"></p><div class="tve" hidden><button type="button" class="btn p" data-g="join">계정신청</button><button type="button" class="btn" data-tv="re">처음부터 다시 보기</button></div></div>`;
}
function paint() {
  if (!box || !box.isConnected) return stop(); const x = SC[n], c = now(), im = $('.tvp img'), r = $('.tvr');
  if (im.dataset.k !== x[0]) { im.dataset.k = x[0]; im.src = `shots/${x[0]}.jpg`; im.alt = `${x[2]} 화면`; } const k = n + '', b = x[1]; if (r.dataset.k !== k) { r.dataset.k = k; r.hidden = !b; if (b) Object.assign(r.style, { left: b[0] + '%', top: b[1] + '%', width: b[2] + '%', height: b[3] + '%' }); }
  let s = 0; x[4].forEach((y, i) => { if (c >= y[0] - .05) s = i; }); const h = x[4].map((y, i) => i === s && (go || c > 0) ? `<b>${y[1]}</b>` : y[1]).join(' '), p = $('.tvs'); if (p.innerHTML !== h) p.innerHTML = h; const g = $('.tvm'), l = x[5]; g.hidden = !l; if (l && g.firstChild.textContent !== l[0]) { g.firstChild.textContent = l[0]; g.firstChild.href = l[1]; } const h2 = `${n + 1}. ${x[2]}`, H = $('h2'); if (H.textContent !== h2) H.textContent = h2;
  $('.tvt').textContent = `${mmss(Math.min(ALL, T0[n] + c))} / ${mmss(ALL)}`; box.querySelectorAll('.tvl button').forEach((e, i) => { e.firstChild.style.width = (i < n ? 100 : i > n ? 0 : Math.min(100, c / x[3] * 100)) + '%'; if (i === n) e.setAttribute('aria-current', 'true'); else e.removeAttribute('aria-current'); });
}
const btns = () => { if (!box) return; const pb = $('.tvc [data-tv=play]'); pb.innerHTML = go ? IC.pause + '멈춤' : IC.play + (end ? '다시 보기' : '재생'); $('.tvb').hidden = go || n > 0 || now() > .05; const m = $('[data-tv=mute]'); m.innerHTML = (mute ? IC.off : IC.on) + (mute ? '소리 켜기' : '소리 끄기'); $('.tve').hidden = !end; $('[data-tv=prev]').disabled = !n; $('[data-tv=next]').disabled = n === SC.length - 1; };
function frame() { if (!go) return; paint(); if (!go) return; if ((!au || au.error) && now() >= SC[n][3]) return fin(); raf = requestAnimationFrame(frame); }
function fin() { if (n < SC.length - 1) return to(n + 1, true); go = false; end = true; t = SC[n][3]; cancelAnimationFrame(raf); btns(); }
const halt = () => { if (au) { au.onended = null; au.pause(); au = null; } cancelAnimationFrame(raf); };
async function to(i, run) {
  const me = ++tok; halt(); n = i; t = 0; end = false; go = !!run; t1 = performance.now(); paint(); btns(); if (!run) return; const u = await load(i); if (me !== tok) return; if (i < SC.length - 1) load(i + 1); t1 = performance.now();
  if (u) { const a = new Audio(u); a.muted = mute; a.onended = () => { if (me === tok) fin(); }; try { await a.play(); if (me !== tok) { a.pause(); return; } au = a; } catch (e) { au = null; t1 = performance.now(); } } if (me === tok && go) frame();
}
function play() { if (go) { t = now(); go = false; if (au) au.pause(); cancelAnimationFrame(raf); paint(); return btns(); } { const w = $('.twv'), r = w.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 180) w.scrollIntoView({ block: 'start' }); } if (end) return to(0, true); if (au) { go = true; au.play().catch(() => { au = null; }); btns(); return frame(); } if (t > 0) { go = true; t1 = performance.now(); btns(); return frame(); } to(n, true); }
function stop() { tok++; halt(); go = false; t = 0; box = null; }
document.addEventListener('click', e => { if (go && box && box.contains(e.target) && e.target.closest('.tvm a')) return play(); const a = e.target.closest?.('[data-tv]'); if (!a || !box || !box.contains(a)) return; const k = a.dataset.tv; if (k === 'play') play(); else if (k === 're') to(0, true); else if (k === 'to') to(+a.dataset.v, go || end || n > 0 || now() > 0); else if (k === 'prev') to(Math.max(0, n - 1), go); else if (k === 'next') to(Math.min(SC.length - 1, n + 1), go); else if (k === 'mute') { mute = !mute; if (au) au.muted = mute; btns(); } });
window.TOUR = { SC, stop, page(e) { stop(); n = 0; end = false; shell(e); paint(); btns(); }, state: () => ({ n, go, mute, au: !!au, end, c: now() }) };
})();
