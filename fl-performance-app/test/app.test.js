const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { lerEndereco } = require('../scripts/endereco');

test('endereço precisa ser https e só o domínio', () => {
  assert.equal(lerEndereco('https://app.exemplo.com.br').origem, 'https://app.exemplo.com.br');
  for (const ruim of [undefined, '', 'app.exemplo.com', 'http://app.exemplo.com', 'https://app.exemplo.com/app'])
    assert.throws(() => lerEndereco(ruim));
});

// Roda no Chromium com os plugins nativos simulados. Pulado se não houver Playwright.
let chromium;
try { ({ chromium } = require('playwright')); } catch {}

async function pagina(t, { nativo, plataforma = 'android', falha } = {}) {
  const srv = http.createServer((q, r) => {
    if (q.url === '/r.pdf') { r.setHeader('content-type', 'application/pdf'); return r.end('PDF-OK'); }
    r.setHeader('content-type', 'text/html; charset=utf-8'); r.end('<a id=a href=/r.pdf download="Avaliação 1.pdf">x</a>');
  }).listen(0);
  const b = await chromium.launch();
  t.after(async () => { await b.close(); srv.close(); });
  const p = await b.newPage();
  await p.addInitScript(({ nativo, plataforma, falha }) => {
    window.log = [];
    if (!nativo) return;
    const reg = (n) => async (o) => { log.push([n, o]); return { uri: 'file:///cache/' + o.path }; };
    window.Capacitor = { isNativePlatform: () => true, getPlatform: () => plataforma, Plugins: {
      Filesystem: { writeFile: reg('write'), appendFile: reg('append') },
      Share: { share: async (o) => { log.push(['share', o]); if (falha) throw new Error(falha); } },
      Haptics: { vibrate: reg('vibrate') } } };
  }, { nativo, plataforma, falha });
  await p.goto(`http://localhost:${srv.address().port}/`);
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '../integracao-site/nativo.js'), 'utf8') });
  return p;
}
const op = { skip: !chromium && 'sem Playwright' };

test('no navegador comum não muda nada', op, async (t) => {
  const p = await pagina(t, { nativo: false });
  assert.equal(await p.evaluate(() => document.documentElement.className), '');
});

test('link de PDF abre o compartilhar com o arquivo', op, async (t) => {
  const p = await pagina(t, { nativo: true });
  await p.click('#a');
  await p.waitForFunction(() => log.some((l) => l[0] === 'share'));
  const log = await p.evaluate(() => log);
  assert.equal(Buffer.from(log[0][1].data, 'base64').toString(), 'PDF-OK');
  assert.deepEqual(log[1][1].files, ['file:///cache/compartilhar/Avaliação 1.pdf']);
});

test('link criado por script também', op, async (t) => {
  const p = await pagina(t, { nativo: true });
  await p.evaluate(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['oi'])); a.download = 'x.txt'; a.click(); });
  await p.waitForFunction(() => log.some((l) => l[0] === 'share'));
});

test('vídeo grande é gravado em partes sem corromper', op, async (t) => {
  const p = await pagina(t, { nativo: true });
  const igual = await p.evaluate(async () => {
    const orig = new Uint8Array(2_000_003).map((_, i) => (i * 31) % 251);
    await navigator.share({ files: [new File([orig], 'v.mp4')] });
    const partes = log.filter((l) => l[0] !== 'share').map((l) => atob(l[1].data)).join('');
    return partes.length === orig.length && orig.every((b, i) => partes.charCodeAt(i) === b);
  });
  assert.ok(igual);
});

test('cancelar o compartilhar vira AbortError', op, async (t) => {
  const p = await pagina(t, { nativo: true, falha: 'Share canceled' });
  assert.equal(await p.evaluate(() => navigator.share({ text: 'x' }).catch((e) => e.name)), 'AbortError');
});

test('vibração no iPhone segue o padrão', op, async (t) => {
  const p = await pagina(t, { nativo: true, plataforma: 'ios' });
  await p.evaluate(() => navigator.vibrate([50, 20, 80]));
  await p.waitForFunction(() => log.length === 2);
  assert.deepEqual(await p.evaluate(() => log.map((l) => l[1].duration)), [50, 80]);
});
