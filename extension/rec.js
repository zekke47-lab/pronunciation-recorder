// 발음 녹음기 화면에서 돎
addEventListener('message', (e) => {
  const m = e.data;
  if (e.source !== window || !m || m.__rq !== 1 || m.to !== 'quiz') return;
  try { chrome.runtime.sendMessage({ from: 'rec', m }).catch(() => {}); } catch (x) {}
});
chrome.runtime.onMessage.addListener((x) => { if (x && x.m) postMessage({ ...x.m, __rq: 1, to: 'rec' }, location.origin); });
