/* global __dirname */
// Gera os PNGs nativos da marca 2.0.0 (ícone do app, ícone adaptativo, splash e ícone de
// notificação) a partir de assets/marca/*.svg, rasterizando com o Edge (ou Chrome) headless.
// Rode com: node scripts/gerar-marca-nativa.js
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const raiz = path.join(__dirname, '..');
const navegador = [
  process.env.NAVEGADOR,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && fs.existsSync(p));
if (!navegador) throw new Error('Edge ou Chrome não encontrado (defina NAVEGADOR).');

const svg = (nome, cor) =>
  fs
    .readFileSync(path.join(raiz, `assets/marca/assinatura-${nome}.svg`), 'utf8')
    .replace(/fill="white"/g, `fill="${cor}"`)
    .replace(/<svg width="[^"]*" height="[^"]*"/, '<svg width="100%" height="100%"');

// Fundo do ícone: gradiente da receita home no Dark (src/theme/fundos.ts)
const GRADIENTE = 'linear-gradient(180deg,#4b5169 0%,#455b5d 35%,#2e3b4c 72%,#182331 100%)';

/** Espiral centralizada ocupando `fracao` do lado. */
const simbolo = (cor, fracao, fundo = 'transparent') => `
  <div style="width:100vw;height:100vh;display:grid;place-items:center;background:${fundo}">
    <div style="width:${fracao * 100}vw;height:${fracao * 100}vw">${svg('simbolo', cor)}</div>
  </div>`;

/** Assinatura inteira (espiral + nome) com as proporções do componente Marca. */
const assinatura = (cor, largura) => {
  const k = largura / 87;
  return `
  <div style="width:100vw;height:100vh;display:grid;place-items:center">
    <div style="position:relative;width:${87 * k}px;height:${23 * k}px">
      <div style="position:absolute;left:${-0.2 * k}px;top:${5.1 * k}px;width:${17.4 * k}px;height:${17.4 * k}px">${svg('simbolo', cor)}</div>
      <div style="position:absolute;left:${19.6 * k}px;top:0;width:${67.5 * k}px;height:${23 * k}px">${svg('nome', cor)}</div>
    </div>
  </div>`;
};

const pecas = [
  // Ícone do app (iOS e fallback): espiral clara sobre o gradiente
  ['assets/icon.png', 1024, 1024, simbolo('#FFFFFF', 0.44, GRADIENTE)],
  // Ícone adaptativo do Android: a espiral fica dentro da zona segura (66%)
  ['assets/android-icon-background.png', 512, 512, `<div style="width:100vw;height:100vh;background:${GRADIENTE}"></div>`],
  ['assets/android-icon-foreground.png', 512, 512, simbolo('#FFFFFF', 0.3)],
  ['assets/android-icon-monochrome.png', 432, 432, simbolo('#FFFFFF', 0.36)],
  // Splash: assinatura com a tinta de text/primary de cada modo
  ['assets/splash-icon.png', 1088, 400, assinatura('#222222', 900)],
  ['assets/splash-icon-dark.png', 1088, 400, assinatura('#FFFFFF', 900)],
  // Ícone de notificação: silhueta branca com 2 dp de respiro
  ...[
    ['mdpi', 24],
    ['hdpi', 36],
    ['xhdpi', 48],
    ['xxhdpi', 72],
    ['xxxhdpi', 96],
  ].map(([d, lado]) => [
    `modules/consi-pausa/android/src/main/res/drawable-${d}/consi_notificacao.png`,
    lado,
    lado,
    simbolo('#FFFFFF', 20 / 24),
  ]),
];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'consi-marca-'));
for (const [destino, w, h, corpo] of pecas) {
  const html = path.join(tmp, 'peca.html');
  fs.writeFileSync(html, `<!doctype html><html><body style="margin:0;background:transparent">${corpo}</body></html>`);
  execFileSync(navegador, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--default-background-color=00000000',
    `--window-size=${w},${h}`,
    `--screenshot=${path.join(raiz, destino)}`,
    `file:///${html.replace(/\\/g, '/')}`,
  ], { stdio: 'ignore' });
  console.log(`${destino} (${w}×${h})`);
}
fs.rmSync(tmp, { recursive: true, force: true });
