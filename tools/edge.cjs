/* 画面なしのEdge（またはChrome）で、ページを file:// のまま開く。ほかの道具から使う。
   使う人のブラウザやクリップボードには影響しない。場所が違うときは、環境変数 TB_BROWSER に実行ファイルを指定する。 */
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os'), { pathToFileURL } = require('url');
const sleep = (t) => new Promise((r) => setTimeout(r, t));
exports.sleep = sleep; exports.root = path.join(__dirname, '..');
exports.browse = async (work) => {
  const exe = [process.env.TB_BROWSER, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((p) => p && fs.existsSync(p));
  if (!exe) throw new Error('EdgeもChromeも見つからない。TB_BROWSER に場所を指定する');
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'textbook-')), p = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--window-size=1300,900', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let port; p.stderr.on('data', (d) => { const m = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(d); if (m) port = m[1]; });
  try {
    for (let i = 0; i < 75 && !port; i++) await sleep(200);
    let t; for (let i = 0; i < 40 && !t; i++) { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); if (!t) await sleep(150); }
    const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => { ws.onopen = r; });
    let id = 0; const wait = {}, errors = []; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') { const x = m.params.exceptionDetails; errors.push((x.exception?.description || x.text).split('\n')[0]); } if (m.id) { wait[m.id](m); delete wait[m.id]; } };
    const cmd = (method, params = {}) => new Promise((r) => { wait[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
    const ev = async (x) => { const r = (await cmd('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true, userGesture: true })).result; if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await cmd('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] });
    await cmd('Runtime.enable');
    const open = async (file) => {
      errors.length = 0;
      const url = pathToFileURL(path.join(exports.root, file)).href; await cmd('Page.navigate', { url });
      for (let i = 0; i < 50; i++) { await sleep(100); if (await ev(`location.href===${JSON.stringify(url)}&&document.documentElement.dataset.ready==='1'`).catch(() => false)) return true; } return false;
    };
    return await work({ cmd, ev, open, errors });
  } finally { p.kill(); await sleep(600); try { fs.rmSync(prof, { recursive: true, force: true }); } catch { /* 後で片づく一時フォルダ */ } }
};
