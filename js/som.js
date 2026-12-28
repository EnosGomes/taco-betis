/* SOM: tudo feito na hora, sem arquivos. pan de -1 (esquerda) a 1 (direita). */
let ac, saida, busFx, busMus, ruido, amb = null; const NIVEL = { fx: 1, mus: 1, fxLiga: true, musLiga: true };
export const som = {
  liga() { if (ac) { ac.resume?.(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.connect(ac.destination); busFx = ac.createGain(); busMus = ac.createGain(); busFx.connect(c); busMus.connect(c); saida = busFx; this.niveis(); ruido = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; geraAgua(); } catch { ac = null; } },
  /* volume e liga/desliga de cada um, separados */
  niveis(n) { Object.assign(NIVEL, n); if (ac) { busFx.gain.value = NIVEL.fxLiga ? .75 * NIVEL.fx : 0; busMus.gain.value = NIVEL.musLiga ? .8 * NIVEL.mus : 0; } },
  nota(f0, f1, dur, vol = .2, tipo = 'sine', pan = 0, em = 0) { if (!ac) return; const t = ac.currentTime + em, o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); p.pan.value = pan; o.connect(g).connect(p).connect(saida); o.start(t); o.stop(t + dur + .02); },
  chiado(freq, dur, vol, pan = 0, em = 0) { if (!ac) return; const t = ac.currentTime + em, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner(); s.buffer = ruido; f.type = 'bandpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); p.pan.value = pan; s.connect(f).connect(g).connect(p).connect(saida); s.start(t, Math.random() * .7); s.stop(t + dur); },
  passo(vol, pan) { this.chiado(300 + Math.random() * 150, .08, vol, pan); },
  risada(vol, pan) { const b = 620 + Math.random() * 260; for (let i = 0; i < 4; i++) this.nota(b * (1.15 - i * .06), b * .85, .1, vol, 'triangle', pan, i * .12); },
  pulo() { this.nota(240, 470, .16, .13, 'triangle'); },
  cai(f) { this.chiado(190, .14, .25 + f * .3, 0); this.nota(130, 60, .1, .1 + f * .25); },
  porta(abre, vol = .3, pan = 0) { this.nota(abre ? 180 : 260, abre ? 330 : 150, .22, vol * .35, 'sawtooth', pan); this.chiado(abre ? 700 : 260, .12, vol, pan, abre ? .05 : .2); },
  galinha(vol, pan) { for (let i = 0; i < 3; i++) this.nota(620 + i * 90, 480, .09, vol, 'square', pan, .1 + i * .13); },
  vento() { this.chiado(1500, .16, .18); this.nota(500, 190, .15, .05); },
  plaft(pan = 0) { this.chiado(2400, .09, .7, pan); this.chiado(700, .14, .5, pan, .02); this.nota(700, 1100, .12, .14, 'triangle', pan, .08); },
  folha(pan = 0) { for (let i = 0; i < 4; i++) this.chiado(2600 + i * 400, .09, .25, pan, i * .06); },
  conta(n) { this.nota(n === 1 ? 660 : 440, n === 1 ? 660 : 440, .14, .16, 'triangle'); },
  viu() { this.nota(520, 1040, .13, .2, 'square'); this.nota(1040, 1040, .16, .14, 'square', 0, .13); },
  bate() { this.nota(190, 80, .14, .5); this.nota(190, 80, .14, .5, 'sine', 0, .16); this.nota(240, 80, .2, .6, 'sine', 0, .32); [523, 659, 784].forEach((f, i) => this.nota(f, f, .2, .14, 'triangle', 0, .42 + i * .09)); },
  salvou() { [784, 587, 440].forEach((f, i) => this.nota(f, f * .97, .18, .16, 'triangle', 0, i * .13)); },
  ganhou() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.nota(f, f, .24, .17, 'triangle', 0, i * .14)); },
  /* bola */
  chute(f = .5, pan = 0) { this.nota(210 + f * 60, 70, .12, .3 + f * .35, 'sine', pan); this.chiado(900 + f * 900, .06, .2 + f * .3, pan); },
  toque(pan = 0) { this.nota(190, 110, .06, .12, 'sine', pan); },
  quica(f, pan = 0) { this.nota(170, 90, .08, Math.min(.35, f * .05), 'sine', pan); },
  quina(pan = 0) { this.nota(330, 150, .09, .4, 'triangle', pan); this.chiado(1800, .05, .4, pan); },
  trave(pan = 0) { this.nota(880, 820, .5, .3, 'triangle', pan); this.nota(1330, 1290, .35, .14, 'sine', pan); this.chiado(1200, .06, .5, pan); },
  apito(n = 1) { for (let i = 0; i < n; i++) { const e = i * .28, d = i === n - 1 ? .5 : .18; this.nota(2350, 2300, d, .1, 'square', 0, e); this.nota(2480, 2420, d, .08, 'square', 0, e); } },
  torcida(f = 1) { for (let i = 0; i < 7; i++) { this.chiado(600 + Math.random() * 900, .5 + Math.random() * .7, .16 * f, Math.random() * 1.4 - .7, i * .09); this.nota(330 + Math.random() * 260, 420 + Math.random() * 200, .5, .035 * f, 'sawtooth', Math.random() * 1.4 - .7, i * .07); } },
  eita() { for (let i = 0; i < 4; i++) this.nota(300 + i * 45, 520 + i * 40, .32, .06, 'sawtooth', i * .4 - .6, i * .03); },
  uuh() { for (let i = 0; i < 4; i++) this.nota(430 + i * 40, 210 + i * 25, .55, .06, 'sawtooth', i * .4 - .6, i * .03); },
  /* ginásio: um murmúrio contínuo que sobe quando a jogada esquenta */
  ambiente(liga) { if (!ac) return; if (!liga) { amb?.s.stop(); amb = null; return; } if (amb) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; s.loop = true; f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .6; g.gain.value = .035; s.connect(f).connect(g).connect(saida); s.start(); amb = { s, g }; },
  /* estádio: teclado de órgão, palmas e a festa do home run */
  tecla(f, em, dur = .16, v = .07) { for (const [k, w] of [[1, 1], [2, .6], [3, .28], [4, .2]]) this.nota(f * k, f * k, dur, v * w, 'sine', .25, em); },
  orgao() { const T = [[0, 4, 7, 12, 7, 12], [7, 7, 9, 7, 12, 11], [0, 0, 5, 4, 2, 7], [12, 11, 9, 7, 4, 7]], l = T[Math.random() * T.length | 0], R = [0, .17, .34, .55, .85, 1.05]; l.forEach((n, i) => this.tecla(262 * 2 ** (n / 12), R[i], i === 5 ? .55 : .17)); this.torcida(.3); },
  palmas() { for (let q = 0; q < 2; q++) for (const e of [0, .42, .84, 1.05, 1.26]) for (let i = 0; i < 4; i++) this.chiado(1100 + Math.random() * 700, .06, .12, Math.random() * 1.6 - .8, q * 1.9 + e + Math.random() * .035); },
  homerun() { this.torcida(1.3); this.sobe(.34, 5); [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => this.tecla(196 * 2 ** (n / 12), .25 + i * .09, i === 6 ? .9 : .14, .09)); for (let i = 0; i < 6; i++) { this.chiado(260, .5, .5, Math.random() - .5, .3 + i * .42); this.nota(110, 40, .35, .3, 'sine', 0, .3 + i * .42); } },
  sobe(v = .12, dur = 1.4) { if (!amb) return; const t = ac.currentTime, p = amb.g.gain; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + .12); p.exponentialRampToValueAtTime(.035, t + dur); },
  bolada(f, pan = 0) { this.chiado(1500, .07, .6 + f * .3, pan); this.nota(240, 70, .16, .5, 'sine', pan); this.chiado(420, .12, .4, pan, .015); },
  agarrou(pan = 0) { this.chiado(800, .06, .5, pan); this.nota(180, 120, .08, .35, 'sine', pan); this.nota(620, 930, .12, .13, 'triangle', pan, .05); },
  mae() { this.nota(700, 880, .3, .16, 'triangle'); this.nota(880, 560, .6, .16, 'triangle', 0, .32); }
};

/* ================= ÁGUA =================
   Água soa como um baque macio seguido de muitas bolhas; cada bolha é uma notinha curta que sobe.
   Os sons são calculados uma vez e tocados em velocidades diferentes, para nunca saírem iguais. */
const AGUA = {}; function faz(dur, f) { const sr = 22050, b = ac.createBuffer(1, Math.floor(dur * sr), sr), d = b.getChannelData(0); f(d, sr); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] *= .9 / (m || 1) * Math.min(1, (d.length - i) / 200); return b; }
function bolha(d, sr, t0, f, dur, a) { const n0 = Math.floor(t0 * sr), n = Math.floor(dur * sr); let fase = Math.random() * 6; const sobe = 1.2 + Math.random() * 2.2; for (let i = 0; i < n && n0 + i < d.length; i++) { const t = i / n; fase += 6.2832 * f * (1 + sobe * t * t) / sr; d[n0 + i] += Math.sin(fase) * a * Math.min(1, i / 18) * Math.exp(-4.6 * t); } }
function molhado(d, sr, corte0, corte1, queda, a, ataque = .004) { let b1 = 0, b2 = 0, g = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, c = corte1 + (corte0 - corte1) * Math.exp(-t * 11), k = 1 - Math.exp(-6.2832 * c / sr); if (i % 90 === 0) g = .55 + Math.random() * .45; const r = Math.random() * 2 - 1; b1 += (r - b1) * k; b2 += (b1 - b2) * k; d[i] += b2 * a * g * Math.min(1, t / ataque) * Math.exp(-t * queda); } }
function geraAgua() {
  const vez = (n, f) => Array.from({ length: n }, f), R = Math.random;
  AGUA.splash = vez(5, () => faz(.75, (d, sr) => { molhado(d, sr, 5200, 700, 9, 3.2); molhado(d, sr, 420, 130, 20, 5); for (let i = 0; i < 46; i++) bolha(d, sr, .015 + R() ** 1.7 * .5, 260 + R() ** 2 * 1700, .025 + R() * .07, .05 + R() * .2); }));
  AGUA.pingo = vez(8, () => faz(.26, (d, sr) => { molhado(d, sr, 4200, 900, 34, 1.7); molhado(d, sr, 520, 200, 50, 2); for (let i = 0; i < 8; i++) bolha(d, sr, .004 + R() * .12, 480 + R() * 1500, .02 + R() * .05, .12 + R() * .25); }));
  AGUA.levou = vez(6, () => faz(.42, (d, sr) => { molhado(d, sr, 3600, 480, 15, 3); molhado(d, sr, 300, 110, 24, 6.5); for (let i = 0; i < 22; i++) bolha(d, sr, .02 + R() * .26, 200 + R() * 900, .03 + R() * .07, .08 + R() * .2); }));
  AGUA.mergulho = vez(3, () => faz(.9, (d, sr) => { molhado(d, sr, 2600, 260, 7, 3); molhado(d, sr, 260, 90, 9, 6); for (let i = 0; i < 44; i++) bolha(d, sr, .08 + R() * .7, 130 + R() * 620, .05 + R() * .1, .1 + R() * .22); }));
  AGUA.jorro = [faz(1.6, (d, sr) => { let b = 0, e = 0; for (let i = 0; i < d.length; i++) { b += ((R() * 2 - 1) - b) * .42; e += (b - e) * .06; d[i] = (b - e) * .5; } for (let i = 0; i < 150; i++) bolha(d, sr, R() * 1.5, 500 + R() * 1900, .015 + R() * .03, .03 + R() * .08); })];
  AGUA.vento = [faz(2.4, (d, sr) => { let b = 0, c = 0; for (let i = 0; i < d.length; i++) { const k = .045 + .03 * Math.sin(i / sr * 2.618); b += ((R() * 2 - 1) - b) * k; c += (b - c) * .3; d[i] = c; } })];
}
const escolhe = l => l[Math.random() * l.length | 0]; let ventoV = null;
Object.assign(som, {
  toca(nome, vol, vel = 1, pan = 0, em = 0, dur) { if (!ac || vol < .015 || !AGUA[nome]) return; const t = ac.currentTime + em, s = ac.createBufferSource(), g = ac.createGain(), p = ac.createStereoPanner(), b = escolhe(AGUA[nome]); s.buffer = b; s.playbackRate.value = vel * (.88 + Math.random() * .26); p.pan.value = Math.max(-1, Math.min(1, pan)); s.connect(g).connect(p).connect(saida); if (dur) { const o = Math.random() * (b.duration - dur * 1.3); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * .3); g.gain.linearRampToValueAtTime(.0001, t + dur); s.start(t, Math.max(0, o), dur * 1.3); } else { g.gain.value = vol; s.start(t); } },
  /* som filtrado e macio, para instrumentos e madeira */
  corda(f, dur, vol, tipo = 'sawtooth', corte = 1800, pan = 0, em = 0) { if (!ac) return; const t = ac.currentTime + em, o = ac.createOscillator(), l = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner(); o.type = tipo; o.frequency.value = f; l.type = 'lowpass'; l.Q.value = 2; l.frequency.setValueAtTime(corte, t); l.frequency.exponentialRampToValueAtTime(Math.max(120, corte * .25), t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur); p.pan.value = pan; o.connect(l).connect(g).connect(p).connect(saida); o.start(t); o.stop(t + dur + .03); },
  jato(v, pan = 0) { this.toca('jorro', .34 * v, 1.25, pan, 0, .1); },
  ploc(v, pan = 0) { this.toca('pingo', .4 * v, 1, pan); },
  splash(v, pan = 0) { this.toca('splash', .95 * v, 1, pan); },
  jorro(v) { this.toca('jorro', .42 * v, .95, 0, 0, .22); },
  agua(v) { this.toca('mergulho', .6 * v, 1.1); }, glub(v) { this.toca('mergulho', .5 * v, .75); },
  dor() { this.toca('levou', .95, .95); }, acertei() { this.toca('pingo', .5, 1.5); },
  tirao(v) { this.toca('splash', .5 * v, 1.7); this.nota(210, 60, .13, .45 * v, 'sine'); this.chiado(1400, .07, .5 * v); },
  estalo(v, pan = 0) { this.toca('pingo', .55 * v, 1.35, pan); this.nota(260, 110, .06, .3 * v, 'sine', pan); },
  bipe(v) { this.nota(1250, 1250, .06, .1 * v, 'square'); }, toc(v) { this.nota(240, 150, .07, .25 * v, 'triangle'); }, seco() { this.chiado(900, .05, .35); this.nota(150, 110, .08, .2, 'triangle'); },
  gelo(v) { [1900, 2500, 3100].forEach((f, i) => this.nota(f, f * .8, .16, .08 * v, 'triangle', 0, i * .04)); this.chiado(5200, .2, .3 * v); },
  tampa(v) { this.nota(740, 690, .16, .14 * v, 'triangle'); this.nota(1130, 1080, .12, .07 * v, 'triangle'); }, cura(v) { this.nota(620, 930, .12, .07 * v, 'sine'); this.toca('pingo', .18 * v, 1.6); },
  asa(v, robo) { this.toca('vento', 1.3 * v, 1.9, 0, 0, .45); if (robo) for (let i = 0; i < 9; i++) this.nota(900 + i * 130, 700 + i * 130, .03, .045 * v, 'triangle', (i % 3 - 1) * .4, i * .026); else this.nota(320, 640, .22, .05 * v, 'sine'); }, fechaAsa(v) { this.toca('vento', .7 * v, 1.3, 0, 0, .25); this.nota(520, 210, .16, .08 * v, 'triangle'); },
  /* vento contínuo enquanto plana */
  voando(v) { if (!ac || !AGUA.vento) return; if (!ventoV) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = AGUA.vento[0]; s.loop = true; g.gain.value = 0; s.connect(g).connect(busFx); s.start(); ventoV = g; } ventoV.gain.setTargetAtTime(v, ac.currentTime, .12); },
  moeda(i = 0) { this.nota(1180, 1180, .07, .1, 'triangle', 0, i * .09); this.nota(1580, 1580, .18, .12, 'triangle', 0, i * .09 + .07); }, caixa() { [784, 988, 1318].forEach((f, i) => this.nota(f, f, .13, .13, 'triangle', 0, i * .08)); },
  boing(v) { this.nota(150, 520, .3, .3 * v, 'sine'); this.nota(300, 900, .2, .06 * v, 'triangle', 0, .03); }, banhou() { this.toca('splash', .55, 1.1); [660, 880, 1175].forEach((f, i) => this.corda(f, .22, .12, 'triangle', 3200, 0, .08 + i * .07)); },
  pisa(v, tinta) { if (tinta) this.toca('pingo', .16 * v, .8); else { this.chiado(330 + Math.random() * 140, .07, 2.2 * v); this.chiado(1700, .03, .3 * v); } },
  portaMadeira(abre, v) { if (v < .03) return; for (let i = 0; i < 7; i++) this.corda(150 + Math.random() * 60 + (abre ? i : 7 - i) * 16, .05, .07 * v, 'sawtooth', 900, 0, i * .035); this.chiado(320, .09, .9 * v, 0, abre ? 0 : .26); this.nota(130, 70, .1, .4 * v, 'sine', 0, abre ? .01 : .26); },
  coracao(v) { this.toca('pingo', .5 * v, .8); [523, 784, 1047].forEach((f, i) => this.corda(f, .25, .13 * v, 'triangle', 3000, 0, i * .07)); }, virada(boa) { (boa ? [523, 659, 784, 1047] : [440, 370, 294]).forEach((f, i) => this.corda(f, .24, .12, 'triangle', 2600, 0, i * .09)); },
  /* rua viva: passarinho, cachorro longe, buzina de moto */
  rua() { const r = Math.random(), p = Math.random() * 1.6 - .8; if (r < .62) { const b = 2500 + Math.random() * 1300; for (let i = 0; i < 3 + Math.random() * 4; i++) this.nota(b * (1 + Math.random() * .2), b * (.8 + Math.random() * .5), .06, .05, 'sine', p, i * .11); } else if (r < .85) for (const e of [0, .26]) { this.corda(330, .13, .11, 'sawtooth', 1100, p, e); this.chiado(700, .09, .14, p, e); } else for (const e of [0, .18]) this.corda(392, .12, .055, 'square', 1300, p, e); }
});
/* ================= MÚSICA =================
   Cada faixa tem batida, acordes e um tema sorteado sempre do mesmo jeito (semente), então toda vez soa igual. */
export const FAIXAS = {
  baiao: { nome: 'Baião da 27', bpm: 112, semente: 27, tom: 110, esc: [0, 2, 4, 5, 7, 9, 10], ac: [0, 0, 5, 7], bumbo: 'x..x..x.x..x..x.', caixa: '....x.......x...', prato: 'x.xxx.xxx.xxx.xx', baixo: 'x..x..x.x..x..x.', lead: 'square', corte: 2200, sino: true },
  frevo: { nome: 'Frevo do Balde', bpm: 148, semente: 91, tom: 130.8, esc: [0, 2, 4, 5, 7, 9, 11], ac: [0, 9, 2, 7], bumbo: 'x...x...x...x...', caixa: 'x.xxx.xxx.xxx.xx', prato: '..x...x...x...x.', baixo: 'x...x...x...x...', lead: 'sawtooth', corte: 2600, suave: .55 },
  batidao: { nome: 'Batidão da Laje', bpm: 130, semente: 58, tom: 98, esc: [0, 2, 3, 5, 7, 8, 10], ac: [0, 0, 8, 7], bumbo: 'x...x..x..x.x...', caixa: '...x..x....x..x.', prato: 'x.x.x.x.x.x.x.x.', baixo: 'x..x..x...x.x...', lead: 'triangle', corte: 3000, palma: true },
  surfe: { nome: 'Surfe no Telhado', bpm: 160, semente: 44, tom: 82.4, esc: [0, 2, 3, 5, 7, 8, 11], ac: [0, 5, 8, 7], bumbo: 'x.......x.x.....', caixa: '....x..x....x...', prato: 'x.x.x.x.x.x.x.x.', baixo: 'x.x.x.x.x.x.x.x.', lead: 'sawtooth', corte: 1700, treme: true },
  fimDeTarde: { nome: 'Fim de tarde', bpm: 86, semente: 12, tom: 110, esc: [0, 2, 4, 7, 9], ac: [0, 9, 5, 7], bumbo: 'x.......x..x....', caixa: '....x.......x...', prato: '..x...x...x...x.', baixo: 'x.....x.x.....x.', lead: 'triangle', corte: 1500, suave: .5, calma: true }
};
let mus = null, tocando = '';
Object.assign(som, {
  musica(qual, rapido = 1) {
    if (mus && qual === tocando && rapido === mus.vel) return; if (mus) { clearInterval(mus.id); mus = null; } tocando = ''; if (!qual) return; const F = FAIXAS[qual]; if (!F) return; tocando = qual;
    let s = F.semente * 7919 % 2147483647; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, n7 = F.esc.length, grau = g => F.esc[(g % n7 + n7) % n7] + 12 * Math.floor(g / n7);
    /* tema: duas ideias de dois compassos; A A B A, com o fim variado */
    const ideia = () => { let g = 2 + (rnd() * 4 | 0); const r = []; for (let i = 0; i < 32; i++) { const forte = i % 4 === 0, toca = rnd() < (forte ? .82 : i % 2 ? (F.calma ? .06 : .22) : .5); if (toca) g = Math.max(-1, Math.min(9, g + [-2, -1, -1, 1, 1, 2, 3, 0][rnd() * 8 | 0])); r.push(toca ? g : null); } return r; }, A = ideia(), B = ideia(), fim = ideia();
    let k = 0, prox = 0; const passo = 15 / F.bpm / rapido;
    const id = setInterval(() => { if (!ac || !NIVEL.musLiga || !NIVEL.mus) { prox = 0; return; } if (prox < ac.currentTime) prox = ac.currentTime + .06; const antes = saida; saida = busMus; try { while (prox < ac.currentTime + .28) {
      const em = prox - ac.currentTime, c = k % 16, comp = k >> 4, sec = comp >> 3, ch = F.ac[comp % 4], raiz = F.tom * 2 ** ((ch > 6 ? ch - 12 : ch) / 12), v = F.suave || 1, cheia = sec % 4 !== 3 || comp % 8 > 3;
      if (F.bumbo[c] === 'x' && cheia) { this.nota(120, 46, .17, .42, 'sine', 0, em); this.chiado(180, .03, .3, 0, em); } if (F.caixa[c] === 'x') { const p = F.caixa.split('x').length > 8 ? (c % 4 === 0 ? .15 : .06) : .2; this.chiado(1900, .1, p * 1.5, 0, em); this.nota(210, 150, .07, p * .7, 'triangle', 0, em); if (F.palma) this.chiado(1200, .13, .16, .1, em); }
      if (F.prato[c] === 'x') this.chiado(8200, c % 4 === 2 ? .09 : .03, .07, .25, em); if (F.sino && c % 4 === 2) this.nota(3300, 3290, .12, .02, 'sine', .4, em);
      if (F.baixo[c] === 'x') this.corda(raiz * (c === 8 || c === 12 ? 1.4983 : 1), passo * 2.2, .3, 'sawtooth', 620, 0, em);
      if (c % 8 === (F.calma ? 0 : 4) || F.calma && c === 10) for (const g of [0, 2, 4]) { const st = grau(g + F.esc.findIndex(x => x >= ch % 12)); this.corda(F.tom * 2 * 2 ** (st / 12), F.calma ? .7 : .16, .05 * v, 'triangle', 1800, g * .18 - .3, em); }
      const L = [A, A, B, A][(comp >> 1) % 4], g = (comp % 8 === 7 ? fim : L)[(comp & 1) * 16 + c]; if (g !== null && sec % 4 !== 2) { const f = F.tom * 4 * 2 ** (grau(g) / 12), d = passo * (F.calma ? 3.4 : 1.9); this.corda(f, d, .085 * v, F.lead, F.corte, -.12, em); this.corda(f * 1.004, d, .05 * v, F.lead, F.corte * .8, .15, em); if (F.treme) this.corda(f, passo * .6, .05 * v, F.lead, F.corte, .1, em + passo * .5); }
      k++; prox += passo; } } finally { saida = antes; } }, 80); mus = { id, vel: rapido }; },
  qualMusica() { return tocando; }
});
