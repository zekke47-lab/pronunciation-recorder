// claude.ai 화면(맨 위 창)에서 돎. 퀴즈는 안쪽 틀에 있어, 틀이 보낸 표시(__rq) 있는 신호만 전달함
let frame = null, origin = '*';
addEventListener('message', (e) => {
  const m = e.data;
  if (!m || m.__rq !== 1 || m.to !== 'rec' || e.source === window || !e.source) return;
  frame = e.source; origin = e.origin && e.origin !== 'null' ? e.origin : '*';
  if (m.t === 'hello') toQuiz({ t: 'ready' });
  try { chrome.runtime.sendMessage({ from: 'quiz', m }).catch(() => {}); } catch (x) {}   // 확장 프로그램을 새로 고친 뒤 남은 옛 화면
});
function toQuiz(m) { if (frame) frame.postMessage({ ...m, __rq: 1, to: 'quiz' }, origin); }
chrome.runtime.onMessage.addListener((x) => { if (x && x.m) toQuiz(x.m); });
