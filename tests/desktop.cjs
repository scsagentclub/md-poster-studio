// Exercise the production renderer, preload and file handlers with isolated storage.
const { app, dialog, session } = require('electron');
const { once } = require('node:events');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { setTimeout: delay } = require('node:timers/promises');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'poster-smoke-'));
const input = path.join(dir, 'previous.mdposter.json');
const output = path.join(dir, 'output.zip');
const network = [];
app.setPath('userData', dir);
dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [input] });
dialog.showSaveDialog = async () => ({ canceled: false, filePath: output });
app.whenReady().then(() => {
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*'] }, (request, done) => {
    network.push(request.url);
    done({ cancel: true });
  });
});

async function test(contents) {
  const run = script => contents.executeJavaScript(script, true);
  const wait = async condition => {
    for (let i = 0; i < 200; i++) {
      if (await run(condition)) return;
      await delay(50);
    }
    throw Error(`Timed out waiting for ${condition}`);
  };
  await wait("document.querySelector('.poster-prose') !== null");

  // Open a v1 project before visiting any of the icon tabs.
  const data = {
    markdown: '# 混排 :icon[simple-icons:github]:\n\n$E=mc^2$\n\n~~~ts\nconst x = 42;\n~~~\n\n---\n\n# :icon[fluent-emoji-flat:rocket]:',
    meta: { heroIcon: 'lucide:check-circle' },
    stickers: [{ id: 'test', type: 'icon', iconName: 'fluent-emoji-flat:backhand-index-pointing-right',
      x: 20, y: 35, size: 50, rotation: 0, opacity: 1 }],
  };
  fs.writeFileSync(input, JSON.stringify({ app: 'md-poster-studio', version: 1, data }));
  await run("document.querySelector('header [title^=打开]').click()");
  await wait("document.querySelector('.poster-root .katex') && !!document.querySelector('.hljs-keyword')");
  await wait("document.querySelectorAll('.poster-root svg').length >= 3 && !document.querySelector('[data-assets]')");
  await delay(320);
  await run(`
    window.writes = 0;
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      if (key === 'md-poster-studio-v1') window.writes++;
      return set.call(this, key, value);
    };
    document.querySelector('header [title=放大]').click();
  `);
  await delay(350);
  assert.equal(await run('window.writes'), 0);

  // A release before the next animation frame must not lose the last move.
  await run(`{
    const box = document.querySelector('[data-sticker-box]');
    const send = (target, type, x) => target.dispatchEvent(new PointerEvent(type, {
      pointerId: 1, clientX: x, clientY: 120, bubbles: true,
    }));
    send(box, 'pointerdown', 0);
    for (let i = 1; i <= 60; i++) send(window, 'pointermove', i);
    send(window, 'pointerup', 60);
  }`);
  await wait("window.writes > 0");
  assert.equal(await run('window.writes'), 1);
  const left = "document.querySelector('[data-sticker-box]').style.left";
  const x = await run("JSON.parse(localStorage.getItem('md-poster-studio-v1')).state.stickers[0].x");
  assert.ok(x > 20);
  assert.equal(await run(left), x + '%');
  await run("document.querySelector('header [title^=撤销]').click()");
  await wait(`${left} === '20%'`);
  await run("document.querySelector('header [title^=重做]').click()");
  await wait(`${left} === '${x}%'`);

  // The second page references another icon. Exercise streaming via native IPC.
  await run("[...document.querySelectorAll('header button')].find(b => b.innerText.includes('ZIP')).click()");
  await wait("document.body.innerText.includes('已打包导出')");
  const zip = fs.readFileSync(output);
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
  for (const page of ['01', '02']) assert.ok(zip.includes(`md-poster-${page}.png`));
  assert.equal(zip.readUInt32LE(zip.length - 22), 0x06054b50);

  // Simulate a write failure and assert that the existing file stays intact.
  await run(`(async () => {
    const job = await posterDesktop.beginExport({ defaultPath: 'output.zip' });
    await posterDesktop.writeChunk(job.id, new Uint8Array([1, 2, 3]));
    await posterDesktop.endExport(job.id, false);
  })()`);
  assert.ok(fs.readFileSync(output).equals(zip));
  assert.ok(!fs.readdirSync(dir).some(name => name.endsWith('.tmp')));
  assert.deepEqual(network, []);
}

app.once('browser-window-created', async (_, win) => {
  try {
    await once(win.webContents, 'did-finish-load');
    await test(win.webContents);
    console.log('Desktop smoke test passed');
    app.quit();
  } catch (error) {
    console.error(error);
    app.exit(1);
  }
});
app.on('quit', () => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }));
require('../electron/main.cjs');
