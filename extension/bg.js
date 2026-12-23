// 두 탭 번호를 기억해 두고 신호를 전달함. 내용은 저장하지 않음
const REC = 'https://zekke47-lab.github.io/pronunciation-recorder/';
const S = chrome.storage.session;
const send = async (id, m) => { if (!id) return false; try { await chrome.tabs.sendMessage(id, { m }, { frameId: 0 }); return true; } catch (e) { return false; } };
async function front(id) { try { const t = await chrome.tabs.update(id, { active: true }); await chrome.windows.update(t.windowId, { focused: true }); } catch (e) {} }
// 신호가 온 순서대로 하나씩 처리
let line = Promise.resolve();
chrome.runtime.onMessage.addListener((x, sender) => { if (x && x.m && sender.tab) line = line.then(() => take(x, sender.tab.id)).catch(() => {}); });
async function take({ from, m }, tab) {
  const st = await S.get(['quiz', 'rec', 'wait']);
  if (from === 'rec') {
    if (m.t === 'hello') {
      await S.set({ rec: tab, wait: false });
      const ok = await send(st.quiz, { t: 'need', start: !!st.wait });
      await send(tab, { t: 'ready', quiz: ok });
      return;
    }
    if (m.t === 'front') { if (st.quiz) await front(st.quiz); return; }
    if (!await send(st.quiz, m)) await send(tab, { t: 'off' });
    return;
  }
  if (m.t === 'open') {
    await S.set({ quiz: tab });
    if (await send(st.rec, { ...m, start: true })) await front(st.rec);
    else { await S.set({ wait: true }); await chrome.tabs.create({ url: REC }); }
  } else if (m.t === 'hello') {
    const alive = st.quiz && st.quiz !== tab && await send(st.quiz, { t: 'ready' });
    if (!alive) { await S.set({ quiz: tab }); if (st.rec) await send(st.rec, { t: 'ready', quiz: true }); }
  } else if (tab === st.quiz) await send(st.rec, m);
}
chrome.tabs.onRemoved.addListener(async (id) => {
  const st = await S.get(['quiz', 'rec']);
  if (id === st.quiz) { await S.remove('quiz'); await send(st.rec, { t: 'off' }); }
  if (id === st.rec) await S.remove('rec');
});
