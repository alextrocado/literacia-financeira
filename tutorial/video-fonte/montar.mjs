// Narração (say -v Joana), legendas .srt e montagem do vídeo com ffmpeg.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { SLIDES, paraVoz } from './guiao.mjs';

const D = '/private/tmp/claude-501/s/583214323711/scratchpad/video';
const ANTES = 0.7, DEPOIS = 1.0, TAXA = '168';
fs.mkdirSync(D + '/voz', { recursive: true });
fs.mkdirSync(D + '/seg', { recursive: true });

const dur = (f) => parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());
const hms = (t) => { const ms = Math.round(t * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60, r = ms % 1000; return [h, m, s].map((x) => String(x).padStart(2, '0')).join(':') + ',' + String(r).padStart(3, '0'); };

/* Divide a fala em legendas curtas (até ~84 caracteres, 2 linhas). */
function blocos(texto) {
  const frases = texto.match(/[^.!?]+[.!?]+/g).map((f) => f.trim());
  const out = [];
  for (const f of frases) {
    if (f.length <= 84) { out.push(f); continue; }
    const partes = f.split(/(?<=[,:])\s+/); let atual = '';
    for (const p of partes) {
      if ((atual + ' ' + p).trim().length > 84 && atual) { out.push(atual.trim()); atual = p; } else atual = (atual + ' ' + p).trim();
    }
    if (atual) out.push(atual.trim());
  }
  return out.flatMap((b) => {
    if (b.length <= 84) return [b];
    const pal = b.split(' '); const meio = Math.ceil(pal.length / 2);
    return [pal.slice(0, meio).join(' '), pal.slice(meio).join(' ')];
  });
}
function duasLinhas(b) {
  if (b.length <= 42) return b;
  const pal = b.split(' '); let melhor = null;
  for (let i = 1; i < pal.length; i++) { const a = pal.slice(0, i).join(' '), c = pal.slice(i).join(' '); const d = Math.max(a.length, c.length); if (!melhor || d < melhor.d) melhor = { d, t: a + '\n' + c }; }
  return melhor.t;
}

let t0 = 0; const srt = []; const lista = [];
SLIDES.forEach((s, n) => {
  const id = String(n).padStart(2, '0');
  const aiff = `${D}/voz/v${id}.aiff`, wav = `${D}/voz/v${id}.wav`;
  if (!fs.existsSync(wav) || process.argv.includes('--voz')) {
    execFileSync('say', ['-v', 'Joana', '-r', TAXA, '-o', aiff, paraVoz(s.fala)]);
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', aiff, '-ar', '48000', '-ac', '2', wav]);
  }
  const fala = dur(wav); const total = ANTES + fala + DEPOIS;
  // Legendas: tempo de cada bloco proporcional ao comprimento do texto falado.
  const bs = blocos(s.fala); const pesos = bs.map((b) => paraVoz(b).length + 6); const soma = pesos.reduce((a, b) => a + b);
  let t = t0 + ANTES;
  bs.forEach((b, k) => { const d = fala * pesos[k] / soma; srt.push({ a: t, b: t + d - 0.05, txt: duasLinhas(b) }); t += d; });
  // Segmento: diapositivo parado + voz, com fade curto de imagem.
  const seg = `${D}/seg/s${id}.mp4`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-loop', '1', '-framerate', '30', '-i', `${D}/diapos/d${id}.png`, '-i', wav,
    '-filter_complex', `[0:v]format=yuv420p,fade=t=in:st=0:d=0.35,fade=t=out:st=${(total - 0.35).toFixed(2)}:d=0.35[v];[1:a]adelay=${Math.round(ANTES * 1000)}|${Math.round(ANTES * 1000)},apad=whole_dur=${total.toFixed(3)}[a]`,
    '-map', '[v]', '-map', '[a]', '-t', total.toFixed(3), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-tune', 'stillimage', '-r', '30',
    '-c:a', 'aac', '-b:a', '160k', '-ar', '48000', seg]);
  lista.push(`file '${seg}'`);
  console.log(id, s.titulo.padEnd(36), fala.toFixed(1) + 's');
  t0 += total;
});
fs.writeFileSync(`${D}/seg/lista.txt`, lista.join('\n') + '\n');
fs.writeFileSync(`${D}/legendas.srt`, srt.map((x, i) => `${i + 1}\n${hms(x.a)} --> ${hms(x.b)}\n${x.txt}\n`).join('\n'));
execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', `${D}/seg/lista.txt`, '-c', 'copy', `${D}/sem-legendas.mp4`]);
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', `${D}/sem-legendas.mp4`, '-i', `${D}/legendas.srt`, '-map', '0', '-map', '1', '-c', 'copy', '-c:s', 'mov_text',
  '-metadata:s:s:0', 'language=por', '-metadata', 'title=Dinheiro em jogo: como dar as aulas', `${D}/video.mp4`]);
console.log('total', (t0 / 60).toFixed(1), 'min');
