/* Funções comuns aos geradores de vídeo: captura quadro a quadro e codificação com ffmpeg. */
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const FPS = 30;

/* Interpolação linear por trechos: converte o tempo do vídeo no tempo da animação. */
function mapa(pontos) { // pontos: [[tVideo, tAnim], ...] crescentes
  return tv => {
    if (tv <= pontos[0][0]) return pontos[0][1];
    for (let i = 1; i < pontos.length; i++) {
      const [v0, a0] = pontos[i - 1], [v1, a1] = pontos[i];
      if (tv <= v1) return a0 + (a1 - a0) * (tv - v0) / (v1 - v0);
    }
    return pontos[pontos.length - 1][1];
  };
}

/* Captura `duracao` segundos; `posicionar(page, t)` deixa a página no instante t (s). */
async function capturar(page, duracao, posicionar) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'video-'));
  const n = Math.ceil(duracao * FPS);
  for (let f = 0; f < n; f++) {
    await posicionar(page, f / FPS);
    await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.screenshot({ path: path.join(dir, String(f).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 });
  }
  return { dir, n };
}

/* Codifica em H.264 + AAC. Com `audio`, a narração entra após `atraso` s, normalizada para -14 LUFS (padrão das redes). */
function codificar({ dir, n }, saida, audio, atraso = 0) {
  const ms = Math.round(atraso * 1000);
  const entradaAudio = audio ? ['-i', audio] : ['-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo'];
  const filtro = audio ? ['-filter_complex', `[1:a]adelay=${ms}:all=1,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100,apad[a]`, '-map', '0:v', '-map', '[a]']
                       : ['-map', '0:v', '-map', '1:a'];
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%05d.jpg'), ...entradaAudio, ...filtro,
    '-t', (n / FPS).toFixed(3), '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '128k', '-ar', '44100', '-movflags', '+faststart', saida]);
}

function capa({ dir }, quadro, saida) {
  fs.copyFileSync(path.join(dir, String(quadro).padStart(5, '0') + '.jpg'), saida);
}

function limpar({ dir }) { fs.rmSync(dir, { recursive: true, force: true }); }

module.exports = { FPS, mapa, capturar, codificar, capa, limpar };
