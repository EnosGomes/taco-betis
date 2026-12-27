/* REGRAS DO TACO BETIS (taco, bets): fases, bola, garrafas, batidas em X e bots. Não sabe nada de tela.
   Um time fica com os tacos e defende as garrafas; o outro arremessa.
   Rebateu: os batedores podem correr e bater os tacos no meio. Para bater de novo, cada um precisa chegar ao outro círculo.
   Garrafa derrubada: o jogo acaba, quem derrubou leva 50 pontos e os times trocam de lugar.
   No arremesso vale só a garrafa do outro lado. Tentar a da própria frente é falta: 10 pontos para quem está com os tacos.
   Com um batedor dentro do círculo, aquela garrafa só pode ser derrubada por quem está do outro lado. */
import { RAIO } from './arena.js';
const { sin, cos, hypot, atan2, sqrt, min, max, abs, sign, random, PI } = Math;
export const giro = (a, b) => atan2(sin(b - a), cos(b - a)), acaso = (a, b) => a + random() * (b - a), sino = () => (random() + random() + random() - 1.5) * 1.15;
/* ================= AJUSTES FÁCEIS ================= */
export const BATIDA = 10, META = 50; /* pontos de cada batida; quem chega à META ganha. Derrubar a garrafa vale a META inteira */
export const L = 8.4;              /* distância do meio até cada garrafa, em metros */
export const FALTA = 10;            /* arremessar na garrafa da própria frente dá estes pontos ao outro time */
export const RODA = 1.25;          /* raio do círculo da base */
export const MAO = 1.5;              /* apontar o braço para a bola (controle do Wii) alcança isto a mais */
export const LINHA = 1.55;         /* a linha do arremesso fica a esta distância da garrafa, para trás */
export const PEGA = 1.45, TEMPOPEGA = .3; /* alcance da mão ao apertar agarrar, em metros, e por quanto tempo ela fica aberta */
export const MEIO = 2.2;           /* até onde do meio a batida vale */
export const ANDA = 5.2, CORRE = 6.8, FOLEGO = 2.8, RECUPERA = 5;
export const TACADA = .34, CERTO = .13, ALCANCE = 1.05;  /* duração do golpe, instante perfeito e alcance do taco */
export const ADIANTA = .11;        /* controle do Wii: o golpe é percebido no meio do balanço, este tempo depois de o braço começar */
export const FORCA = [.66, .9];    /* faixa boa da força do arremesso */
const G = 17, GB = 13, RB = .11, ESPERA = 12, LONGA = 24;
/* bots
   tempo: erro na hora de rebater (s)      mira: erro no arremesso (m)         alvo: erro na garrafa aberta (m)
   longe: de até onde tenta a garrafa (m)  rapido: menor força que usa de perto  reage: demora para agir (s)
   passo: velocidade                       forca: força do braço e do taco     medo: folga que quer para sair correndo */
export const NIVEIS = {
  facil: { nome: 'Fácil', tempo: .2, mira: .75, alvo: .38, longe: 8, rapido: .55, reage: .55, passo: .92, forca: 1, medo: .9 },
  medio: { nome: 'Médio', tempo: .16, mira: .48, alvo: .25, longe: 12, rapido: .42, reage: .32, passo: 1.02, forca: 1.08, medo: .8 },
  dificil: { nome: 'Difícil', tempo: .155, mira: .16, alvo: .07, longe: 18, rapido: .34, reage: .14, passo: 1.15, forca: 1.28, medo: .8 }
};
/* o que muda com o taco, a bola e o acessório de cada pessoa */
export const TACO0 = { forca: 1, alcance: 1, janela: 1, peso: 1 }, BOLA0 = { v: 1, quica: 1, atrito: 1, efeito: 1, raio: 1 }, ACC0 = { pega: 1, folego: 1, mira: 1, corre: 1 };
/* moedas da partida */
export const moedasDe = (e, jogos, venceu, nivel) => Math.round((e.batidas * 6 + e.rebateu * 2 + e.derrubou * 25 + e.pegou + jogos * 10 + (venceu ? 40 : 15)) * ({ facil: .7, medio: 1, dificil: 1.4 }[nivel] || 1));
const NADA = () => ({ mx: 0, mz: 0, tiro: false, desl: false, pulo: false, pega: false, golpe: 0, wii: false, mao: false });

export class Jogo {
  constructor(arena, campo, ev, op = {}) {
    this.a = arena; this.cx = campo.x; this.cz = campo.z; this.ev = ev; this.alvo = META; this.bate = op.bate || 1; this.N = NIVEIS[op.nivel] || NIVEIS.medio;
    this.gente = []; this.pontos = [0, 0, 0]; this.t0 = 0; this.tf = 0; this.fase = 'arruma'; this.lado = random() < .5 ? -1 : 1; this.n = 0; this.venceu = 0;
    this.garrafas = [-1, 1].map(s => ({ s, x: this.cx + s * L, z: this.cz, caida: false, ang: 0, dir: 0, treme: 0 }));
    this.bola = { x: this.cx, y: 1, z: this.cz, vx: 0, vy: 0, vz: 0, cx: 0, cz: 0, dono: null, quem: null, rebatida: false, quicou: false, giro: 0, T: BOLA0 };
  }
  get defende() { return 3 - this.bate; }
  entra(o) {
    const k = this.gente.filter(e => e.eq === o.eq).length, e = { id: this.gente.length, nome: '', humano: null, x: 0, y: 0, z: 0, vx: 0, vz: 0, vy: 0, chao: true, noAr: 0, r: 0, ar: 1, golpe: 0, tacada: 0, choca: 0, carga: 0, agarra: 0, agT: 0, sobe: 1, base: k ? 1 : -1, de: 0, livre: true, semPega: 0, batidas: 0, rebateu: 0, derrubou: 0, pegou: 0, mirar: { x: 0, y: 1, z: 0 }, inp: NADA(), bot: { rota: [], tr: 0 }, T: TACO0, B: BOLA0, A: ACC0, ...o };
    this.gente.push(e); return e;
  }
  /* põe todo mundo no lugar de uma vez, no começo */
  comeca() { for (const e of this.gente) { const p = this.lugar(e); e.x = p.x; e.z = p.z; e.y = 0; this.olhaMeio(e); } this.arruma(true); }
  time(eq) { return this.gente.filter(e => e.eq === eq); }
  taco(e) { return e.eq === this.bate; }
  garrafa(s) { return this.garrafas[s < 0 ? 0 : 1]; }
  get arremessa() { return this.gente.find(e => e.eq === this.defende && e.base === this.lado); }
  get batedor() { return this.gente.find(e => e.eq === this.bate && e.base === -this.lado); }
  lugar(e) { const s = e.base; if (this.taco(e)) return { x: this.cx + s * (L - .95), z: this.cz + s * .72 }; return s === this.lado ? { x: this.cx + s * (L + LINHA + .55), z: this.cz - s * .95 } : { x: this.cx + s * (L + 2.8), z: this.cz - s * .35 }; }
  olhaMeio(e) { const s = e.base; e.mirar = { x: this.cx - s * L, y: .5, z: this.cz }; e.r = atan2(e.mirar.x - e.x, e.mirar.z - e.z); }

  /* ---------- fases ---------- */
  arruma(ja) {
    this.fase = 'arruma'; this.tf = 0; this.ja = !!ja; const b = this.bola; if (!ja) this.lado = b.x - this.cx < 0 ? -1 : 1;
    for (const q of [1, 2]) { const [p, o] = this.time(q); if (p && o && !ja) { const d = (e, s) => abs(e.x - this.cx - s * L); const x = d(p, -1) + d(o, 1) <= d(p, 1) + d(o, -1) ? -1 : 1; p.base = x; o.base = -x; } }
    for (const e of this.gente) { e.carga = 0; e.livre = true; e.de = e.base; e.tacada = 0; e.bot.rota = []; e.bot.tr = 0; e.x0 = undefined; }
    b.dono = null; b.rebatida = b.quicou = false; b.cx = b.cz = 0; b.de = { x: b.x, y: b.y, z: b.z }; this.jog = { batidas: 0 }; this.calma = 0; this.ev.arruma?.();
  }
  pronto() { this.fase = 'arremesso'; this.tf = 0; this.n++; for (const e of this.gente) { e.vx = e.vz = 0; this.olhaMeio(e); e.bot.t = acaso(.7, 1.7); e.segurou = e.inp.tiro; } for (const g of this.garrafas) { g.caida = false; } this.bola.dono = this.arremessa; this.bola.T = this.arremessa.B; this.ev.posiciona?.(); }
  solta() { this.fase = 'solta'; this.tf = 0; this.busca = null; this.prevT = 0; this.tVer = 0; this.plano = false; this.tPlano = -1; for (const e of this.gente) { e.bot.reage = this.N.reage * acaso(.7, 1.3); e.bot.rota = []; e.bot.tr = 0; e.carga = 0; e.segurou = e.inp.tiro; } this.ev.valendo?.(); }
  encerra(por, e) { if (this.venceu || this.fase === 'arruma') return; this.ev.encerra?.(por, e, this.jog); this.arruma(); }
  /* novo jogo com os lados trocados */
  troca() { this.venceu = 0; this.pontos = [0, 0, 0]; this.bate = this.defende; for (const e of this.gente) { e.inp = NADA(); e.carga = e.tacada = e.choca = 0; } this.arruma(); }
  soma(eq, n, por) { if (this.venceu || !n) return; this.pontos[eq] += n; this.ev.ponto?.(eq, n); if (this.pontos[eq] >= this.alvo) { this.venceu = eq; this.fase = 'fim'; this.ev.fim?.(eq, por); } }

  passo(dt) {
    this.t0 += dt; this.tf += dt; if (this.fase === 'fim') { /* acabou, mas a bola ainda rola e quem corria vai parando */ for (const e of this.gente) { e.golpe = max(0, e.golpe - dt); e.tacada = max(0, e.tacada - dt); e.choca = max(0, e.choca - dt); this.anda(e, NADA(), dt); } this.voa(dt); for (const g of this.garrafas) g.ang += ((g.caida ? 1 : 0) - g.ang) * min(1, dt * 13); return; }
    for (const e of this.gente) if (!e.humano) this.pensa(e, dt);
    for (const e of this.gente) { e.semPega = max(0, e.semPega - dt); e.agarra = max(0, e.agarra - dt); e.golpe = max(0, e.golpe - dt); e.choca = max(0, e.choca - dt); if (this.fase === 'arruma') this.volta(e, dt); else this.anda(e, e.inp, dt); }
    if (this.fase === 'arruma') { const b = this.bola, a = this.arremessa, k = min(1, this.tf / .8); b.x = b.de.x + (a.x - b.de.x) * k; b.z = b.de.z + (a.z - b.de.z) * k; b.y = b.de.y + (1 - b.de.y) * k + sin(k * PI) * 2.2; if (k >= 1) b.dono = a; if (this.tf > .5) for (const g of this.garrafas) g.caida = false; if (this.tf > (this.ja ? 1 : 1.5) && this.gente.every(e => e.chegou) || this.tf > 4.5) { for (const e of this.gente) { const p = this.lugar(e); e.x = p.x; e.z = p.z; e.y = 0; } this.pronto(); } }
    else { for (const e of this.gente) this.age(e, dt); this.voa(dt / 2); if (this.fase !== 'arruma' && this.fase !== 'fim') this.voa(dt / 2); if (this.fase === 'solta') this.corrida(dt); if (this.fase === 'voo' && this.tf > 2.6) this.encerra('passou'); if (this.fase === 'solta' && this.tf > LONGA) this.encerra('perdida'); }
    for (const g of this.garrafas) { g.ang += ((g.caida ? 1 : 0) - g.ang) * min(1, dt * 13); g.treme = max(0, g.treme - dt); }
  }

  /* ---------- gente ---------- */
  /* volta sozinho para o lugar, entre uma jogada e outra */
  volta(e, dt) { const p = this.lugar(e), d = hypot(p.x - e.x, p.z - e.z), i = NADA(); e.chegou = d < .3; if (!e.chegou) { const q = this.rumo(e, p.x, p.z, dt); i.mx = q.x * min(1, d * 1.6); i.mz = q.z * min(1, d * 1.6); e.mirar.x = e.x + q.x * 4; e.mirar.z = e.z + q.z * 4; } else { e.mirar.x = this.cx - e.base * L; e.mirar.z = this.cz; } this.anda(e, i, dt, 9.5); }
  rumo(e, x, z, dt) { const b = e.bot, d = hypot(x - e.x, z - e.z) || 1; b.tr -= dt; if (b.tr <= 0 || hypot((b.fx ?? 1e9) - x, b.fz - z) > 1.2) { b.tr = acaso(.45, .7); b.fx = x; b.fz = z; b.rota = d < 1.2 || this.a.reta(e, { x, z }) ? [] : this.a.caminho(e, x, z); }
    while (b.rota.length && hypot(b.rota[0].x - e.x, b.rota[0].z - e.z) < .5) b.rota.shift(); const p = b.rota[0] || { x, z }, q = hypot(p.x - e.x, p.z - e.z) || 1; return { x: (p.x - e.x) / q, z: (p.z - e.z) / q }; }
  anda(e, i, dt, fixa) {
    const a = this.a; let v = fixa || (e.humano ? 1 : this.N.passo) * (i.desl && e.ar > 0 && !e.cansado ? CORRE : ANDA) * e.A.corre; if (!fixa && this.taco(e)) v *= .9 / e.T.peso; /* o taco pesa */ if (e.carga > 0) v *= .4; const l = hypot(i.mx, i.mz), mx = l > 1 ? i.mx / l : i.mx, mz = l > 1 ? i.mz / l : i.mz, k = 1 - Math.exp(-dt * (e.chao ? 13 : 4)); e.vx += (mx * v - e.vx) * k; e.vz += (mz * v - e.vz) * k;
    if (!fixa && i.desl && l > .2 && !e.cansado) { e.ar = max(0, e.ar - dt / FOLEGO / e.A.folego); if (e.ar <= 0) e.cansado = true; } else { e.ar = min(1, e.ar + dt / RECUPERA); if (e.ar > .3) e.cansado = false; }
    if (i.pulo && !e.pAntes && e.chao) { e.vy = 6.2; e.chao = false; this.ev.pulo?.(e); } e.pAntes = i.pulo; e.x += e.vx * dt; e.z += e.vz * dt; this.limita(e); const b = a.empurra(e, RAIO);
    if (b && !e.chao && e.vy < 5) { const h = b.topo - e.y; if (h > .3 && h < 1.05 && (b.x - e.x) * mx + (b.z - e.z) * mz > .1) e.vy = sqrt(2 * G * (h + .14)); }
    if (b && !e.humano && e.chao && b.topo < 1.1 && l > .3 && hypot(e.vx, e.vz) > 1) { e.preso = (e.preso || 0) + dt; if (e.preso > .5) { e.preso = 0; e.vy = 6.4; e.chao = false; } }
    const p = a.piso(e.x, e.z, e.y, e.chao ? .45 : .12); if (e.chao && e.y - p < .3) { e.y += (p - e.y) * min(1, dt * 22); e.vy = 0; } else { e.chao = false; e.vy -= G * dt; e.y += e.vy * dt; if (e.y <= p && e.vy <= 0) { e.y = p; e.vy = 0; e.chao = true; } }
    /* portas: quem chega perto abre */
    for (const p of a.portas) if (!p.janela && !p.aberta && hypot(p.x - e.x, p.z - e.z) < 1.25) { a.poePorta(p, true); this.ev.porta?.(p); }
    const an = hypot(e.vx, e.vz), f = e.humano || !an || e.carga > 0 || this.fase === 'arremesso' || this.fase === 'voo' ? atan2(e.mirar.x - e.x, e.mirar.z - e.z) : atan2(e.vx, e.vz); e.r += giro(e.r, f) * min(1, dt * 15);
  }
  /* antes da bola valer, cada um fica no seu pedaço */
  limita(e) { if (this.fase !== 'arremesso' && this.fase !== 'voo') return; const s = e.base, u = (e.x - this.cx) * s, v = e.z - this.cz; let a, b, w; if (this.taco(e)) { a = L - 1.9; b = L + .6; w = 1.6; } else { a = L + LINHA + .3; b = L + 3.8; w = 2.2; } /* arremesso: sempre atrás da linha */ e.x = this.cx + s * max(a, min(b, u)); e.z = this.cz + max(-w, min(w, v)); }

  /* ---------- botão: taco para um time, braço para o outro ---------- */
  age(e, dt) {
    const i = e.inp, b = this.bola; if (e.tacada > 0) { const t = e.tacada; e.tacada = max(0, e.tacada - dt); if (this.vindo(e)) this.contato(e, TACADA - t); }
    const golpe = i.golpe > 0 && !e.golpeA ? i.golpe : 0; e.golpeA = i.golpe > 0; if (e.marca) this.bateWii(e); if (golpe && this.taco(e)) return this.balanco(e, golpe);
    if (this.taco(e)) { if (i.tiro && !e.segurou && e.tacada <= 0 && !(e.pausaT > this.t0) && this.fase !== 'arremesso') { e.tacada = TACADA; e.pausaT = this.t0 + .62; this.ev.tacada?.(e); } else if (i.tiro && !e.segurou && this.fase === 'arremesso' && e.tacada <= 0) { e.tacada = TACADA; this.ev.tacada?.(e, true); } e.segurou = i.tiro; return; }
    /* agarrar: a mão abre por um instante e pega a bola que estiver ao alcance. Errou, espera um pouco */
    if (i.pega && !e.pegAntes && b.dono !== e && !(e.agT > this.t0)) { e.agarra = TEMPOPEGA; e.agT = this.t0 + .5; this.ev.agarra?.(e); } e.pegAntes = i.pega;
    if (i.mao && b.dono !== e) e.agarra = max(e.agarra, .05); if (b.dono !== e) { e.carga = 0; e.segurou = i.tiro; return; }
    const vale = this.fase === 'arremesso' || this.fase === 'solta';
    /* Wii: balança para arremessar. Segurando B, qualquer balanço vale; sem B, só um balanço firme, para não soltar sem querer. A força do braço vira a força do arremesso */
    if (i.wii) { if (i.tiro) e.armou = this.t0 + .3; e.carga = vale && i.tiro ? .78 : 0; if (vale && golpe && (e.armou > this.t0 || golpe > .42 && this.tf > .6)) { e.carga = 0; e.armou = 0; this.lanca(e, min(.95, .56 + .36 * golpe)); return; } if (this.fase === 'arremesso' && this.tf > (i.tiro ? ESPERA + 6 : ESPERA)) { e.carga = 0; const g = this.garrafa(-this.lado); e.mirar = { x: g.x, y: .4, z: g.z }; this.lanca(e, .55); } return; }
    if (vale && i.tiro && (e.carga > 0 || !e.segurou)) { if (!e.carga) e.sobe = 1; e.carga += e.sobe * dt / .85; if (e.carga >= 1) { e.carga = 1; e.sobe = -1; } if (e.carga < .06 && e.sobe < 0) e.sobe = 1; e.carga = max(.02, e.carga); }
    else if (vale && !i.tiro && e.carga > 0) { const f = e.carga; e.carga = 0; this.lanca(e, f); }
    if (this.fase === 'arremesso' && b.dono === e && this.tf > (e.carga ? ESPERA + 6 : ESPERA)) { e.carga = 0; const g = this.garrafa(-this.lado); e.mirar = { x: g.x, y: .4, z: g.z }; this.lanca(e, .55); }
    e.segurou = i.tiro;
  }
  /* Wii com o taco na mão. O balanço vale como se o botão tivesse sido apertado quando o braço começou: mesmo tempo certo, mesma chance.
     Balançar sem bola chegando é só treino e não atrapalha a tacada de verdade */
  balanco(e, g) {
    e.gWii = g; const b = this.bola; let f = 9; if (this.vindo(e)) { const x = e.x + sin(e.r) * .8, z = e.z + cos(e.r) * .8, v = hypot(b.vx, b.vz) || 1; f = (((x - b.x) * b.vx + (z - b.z) * b.vz) / v - ALCANCE * e.T.alcance * .8) / v - CERTO + ADIANTA; }
    if (f > .3) { this.ev.tacada?.(e, true); return; } if (e.pausaT > this.t0) return; e.pausaT = this.t0 + .5; e.tacada = 0; this.ev.tacada?.(e); f /= 1.4; /* folga: balançar o braço é menos exato que apertar um botão */ if (f < -.13) return; e.marca = this.t0 + max(0, f * 1.4 + CERTO - ADIANTA); e.marcaEl = CERTO + f; this.bateWii(e);
  }
  bateWii(e) { if (this.t0 < e.marca) return; e.marca = 0; if (this.vindo(e)) this.contato(e, e.marcaEl, .9 + .2 * e.gWii); }
  /* arremesso com força f (0 a 1): na faixa boa vai reto; fora dela, foge. Andar de lado na hora de soltar dá efeito */
  lanca(e, f) {
    const b = this.bola, T = b.T, m = e.mirar, fora = max(0, FORCA[0] - f, f - FORCA[1]) / e.A.mira, bot = e.humano ? 0 : this.N, er = (.015 + fora * .085) * (bot ? min(1, bot.alvo * 3) : 1), ox = e.x + sin(e.r) * .35, oz = e.z + cos(e.r) * .35, oy = e.y + 1.25; let dx = m.x - ox, dz = m.z - oz; const d0 = hypot(dx, dz) || 1, an = atan2(dx, dz) + sino() * er, v = (this.fase === 'arremesso' ? 11 + 8 * f : 11 + 11 * f) * T.v * (bot ? bot.forca : 1), d = min(d0, this.fase === 'arremesso' ? 30 : 6 + 30 * f), t = d / v, ty = max(RB, min(3, m.y));
    dx = sin(an); dz = cos(an); let ef = 0; if (this.fase === 'arremesso') { const lado = e.vx * -dz + e.vz * dx; ef = e.ef ?? (abs(lado) > .5 ? sign(lado) * 3.2 * T.efeito : 0); e.ef = undefined; }
    Object.assign(b, { dono: null, quem: e, x: ox, y: oy, z: oz, vx: dx * v - -dz * ef * t / 2, vz: dz * v - dx * ef * t / 2, vy: (ty - oy + .5 * GB * t * t) / t + sino() * fora * 1.5 * (bot ? min(1, bot.alvo * 3) : 1), cx: -dz * ef, cz: dx * ef, rebatida: false, quicou: false, passe: this.fase === 'solta', deS: ox < this.cx ? -1 : 1 }); for (const q of this.gente) { q.bot.erro = sino() * this.N.tempo; q.bot.bateu = false; q.bot.rumo = (random() < .5 ? -1 : 1) * acaso(.15, 1); } e.golpe = .32; this.prevT = 0; e.semPega = this.fase === 'arremesso' ? 1.95 : .5; /* quem arremessou demora a se recompor */ this.ev.lanca?.(e, f, ef);
    /* mirou na garrafa da própria frente? */ const mg = this.garrafa(this.lado); b.feio = this.fase === 'arremesso' && hypot(m.x - mg.x, m.z - mg.z) < .8;
    if (this.fase === 'arremesso') { this.fase = 'voo'; this.tf = 0; }
  }
  /* jogou na garrafa da própria frente: 10 pontos para os batedores e arremessa de novo */
  falta_(e, g) { const b = this.bola; g.treme = .5; b.feio = false; b.vx *= -.2; b.vz *= -.2; b.cx = b.cz = 0; this.ev.falta?.(e); this.soma(this.bate, FALTA, 'falta'); if (!this.venceu) this.encerra('falta', e); }
  /* há um batedor dentro do círculo desta garrafa? */
  dentro(e, g) { return hypot(e.x - g.x, e.z - g.z) < RODA + .1; }
  guarda(g) { return this.time(this.bate).find(e => this.dentro(e, g)); }
  /* a bola está ao alcance da mão desta pessoa agora? */
  aoAlcance(e) { const b = this.bola; return !b.dono && !this.taco(e) && e.semPega <= 0 && (this.fase === 'solta' || this.fase === 'voo' && e.base !== this.lado && (b.x - this.cx) * -this.lado >= L) && hypot(b.x - e.x, b.z - e.z) < PEGA * (e.inp.mao ? MAO : 1) * e.A.pega && b.y - e.y < 1.95; }
  /* quem está do lado s pode derrubar a garrafa g? */
  pode(g, s) { return !this.guarda(g) || g.s !== s; }
  /* a bola arremessada vem na direção deste batedor? */
  vindo(e) { const b = this.bola; if (!this.taco(e) || b.dono || b.rebatida || !b.quem || this.taco(b.quem)) return false; if (this.fase === 'voo') return e.base !== this.lado; if (this.fase !== 'solta') return false; const v = hypot(b.vx, b.vz); if (v < 4) return false; const dx = e.x - b.x, dz = e.z - b.z, k = (dx * b.vx + dz * b.vz) / v; return k > -1 && abs(dx * b.vz - dz * b.vx) / v < 2; }
  /* quanto falta para a bola entrar no alcance do taco, descontando o tempo do golpe */
  falta(e) { const b = this.bola, x = e.x + sin(e.r) * .8, z = e.z + cos(e.r) * .8, v = hypot(b.vx, b.vz) || 1, d = ((x - b.x) * b.vx + (z - b.z) * b.vz) / v; return d <= 0 ? -1 : (d - ALCANCE * e.T.alcance * .8) / v - CERTO; }
  contato(e, el, wii) {
    const b = this.bola, T = e.T, u = (el - CERTO) / T.janela; if (b.rebatida || el < .02 || u > .14 || b.y - e.y > 1.75) return; const x = e.x + sin(e.r) * .8, z = e.z + cos(e.r) * .8; if (!wii && hypot(b.x - x, b.z - z) > ALCANCE * T.alcance) return;
    const q = max(0, 1 - abs(u) / .13), m = e.mirar, h = hypot(m.x - e.x, m.z - e.z) || 1, an = atan2(m.x - e.x, m.z - e.z) + u / .13 * .75 + sino() * .12, v = (6.5 + 14 * q ** .8) * T.forca * (wii || 1) * (e.humano ? 1 : sqrt(this.N.forca)), cima = max(-.5, min(1, (m.y - e.y - .9) / h));
    Object.assign(b, { vx: sin(an) * v, vz: cos(an) * v, vy: 1.6 + q * acaso(4, 6.6) + cima * 7, y: max(.35, b.y), cx: 0, cz: 0, rebatida: true, quicou: false, quem: e, passe: false }); e.rebateu++; this.jog.q = q; this.solta(); this.ev.rebate?.(e, q);
  }

  /* ---------- bola ---------- */
  voa(dt) {
    const b = this.bola, a = this.a; if (b.dono) { const e = b.dono; b.x = e.x + sin(e.r) * .28 - cos(e.r) * .2; b.z = e.z + cos(e.r) * .28 + sin(e.r) * .2; b.y = e.y + (e.carga ? 1.25 : .78); b.vx = b.vz = b.vy = 0; return; }
    if (this.fase === 'arremesso') return; const x0 = b.x, y0 = b.y, z0 = b.z; b.vx += b.cx * dt; b.vz += b.cz * dt; b.vy -= GB * dt; const x = b.x + b.vx * dt, z = b.z + b.vz * dt, q = { x, y: b.y - .28, z }; a.empurra(q, RB);
    const dx = q.x - x, dz = q.z - z, l = hypot(dx, dz); if (l > .003) { const n = (b.vx * dx + b.vz * dz) / l; if (n < 0) { b.vx -= (1 + .62 * b.T.quica) * n * dx / l; b.vz -= (1 + .62 * b.T.quica) * n * dz / l; b.cx = b.cz = 0; b.quicou = true; this.ev.parede?.(b, -n); } }
    b.x = q.x; b.z = q.z; b.y += b.vy * dt; const p = a.piso(b.x, b.z, b.y, .12) + RB;
    if (b.y <= p) { b.y = p; if (b.vy < -1) { this.ev.quica?.(b, -b.vy); b.quicou = true; } b.vy = b.vy < -1.1 ? -b.vy * min(.8, .52 * b.T.quica) : 0; b.cx *= .5; b.cz *= .5; const v = hypot(b.vx, b.vz), k = v ? max(0, v - (b.vy ? .5 : 2.6 * b.T.atrito * dt)) / v : 0; b.vx *= k; b.vz *= k; /* parou em cima de telhado ou carro: rola para a rua */ if (p > .8 && v < 1.2) { b.vz += (this.cz - b.z > 0 ? 1 : -1) * 9 * dt; } }
    b.giro += hypot(b.vx, b.vz) * dt / RB;
    if (this.fase === 'fim') return;
    /* garrafas */
    if (b.quem && !this.taco(b.quem)) for (const g of this.garrafas) { if (g.caida) continue; const minha = this.fase === 'voo' && g.s === this.lado; if (minha && this.tf > 1) continue; const R0 = RB * b.T.raio, sx = b.x - x0, sz = b.z - z0, k = max(0, min(1, ((g.x - x0) * sx + (g.z - z0) * sz) / (sx * sx + sz * sz || 1))), y = y0 + (b.y - y0) * k; if (hypot(x0 + sx * k - g.x, z0 + sz * k - g.z) > .15 + R0 || y > .7 + R0 || hypot(b.vx, b.vz) < 1.5) continue;
      if (minha) { this.falta_(b.quem, g); return; }
      if (this.pode(g, b.deS)) { this.cai(g, b); return; } if (g.treme > 0) continue; /* protegida: a bola bate e volta */ g.treme = .5; const n = atan2(b.x - g.x, b.z - g.z), v = hypot(b.vx, b.vz) * .35; b.vx = sin(n) * v; b.vz = cos(n) * v; this.ev.protegida?.(g, b.quem); }
    if (this.fase === 'voo' && b.feio && b.quicou) { this.falta_(b.quem, this.garrafa(this.lado)); return; }
    /* mãos */
    for (const e of this.gente) { if (this.taco(e) || e.semPega > 0 || b.dono) continue; if (this.fase === 'voo' && (e.base === this.lado || (b.x - this.cx) * -this.lado < L + .3)) continue; if (e.humano && e.agarra <= 0) continue; if (hypot(b.x - e.x, b.z - e.z) > (e.humano ? PEGA * (e.inp.mao ? MAO : 1) : .8) * e.A.pega || b.y - e.y > 1.95 || b.y < e.y - .3) continue; b.dono = e; e.agarra = 0; e.segurou = e.inp.tiro; e.bot.pensa = acaso(.1, .3) + this.N.reage * .4; e.pegou++; this.ev.pega?.(e); if (this.fase === 'voo') this.encerra('passou', e); break; }
  }
  /* garrafa no chão: acabou o jogo */
  cai(g, b) { const e = b.quem; g.caida = true; g.dir = atan2(b.vx, b.vz); b.vx = b.vx * .16 + acaso(-1.6, 1.6); b.vz = b.vz * .16 + acaso(-1.6, 1.6); b.vy = 2; b.cx = b.cz = 0; e.derrubou++; this.ev.cai?.(g, e); this.pontos[this.defende] = 0; this.soma(this.defende, META, 'garrafa'); }

  /* ---------- corrida: batidas em X, chegada ao outro círculo e bola de volta ---------- */
  corrida(dt) {
    const [p, o] = this.time(this.bate); for (const e of [p, o]) if (!e.livre) { const g = this.garrafa(-e.de); if (this.dentro(e, g)) { e.livre = true; e.de = g.s; this.ev.chegou?.(e); } }
    if (p.livre && o.livre && p.de !== o.de && abs(p.x - this.cx) < MEIO && abs(o.x - this.cx) < MEIO && abs(p.z - this.cz) < 4 && hypot(p.x - o.x, p.z - o.z) < 1.5) { p.livre = o.livre = false; p.choca = o.choca = .45; p.batidas++; o.batidas++; this.jog.batidas++; this.ev.choca?.((p.x + o.x) / 2, (p.z + o.z) / 2, p, o, this.jog.batidas); this.soma(this.bate, BATIDA, 'batidas'); if (this.venceu) return; }
    /* bola de volta a uma base e os dois batedores guardando as garrafas: todos voltam para os lugares */
    const e = this.bola.dono, calmo = e && this.garrafas.every(g => this.guarda(g)) && this.garrafas.some(g => hypot(e.x - g.x, e.z - g.z) < 3.2); this.calma = calmo && !e.carga ? this.calma + dt : 0; if (this.calma > .7) this.encerra('voltou', e);
  }
  /* por onde a bola vai passar nos próximos segundos, contando quiques e paredes */
  prever() {
    if (this.prevT > this.t0) return this.prev; this.prevT = this.t0 + .12; const b = this.bola, T = b.T, l = this.prev = [], dt = .05; let { x, y, z, vx, vy, vz } = b; if (b.dono) { l.push({ t: 0, x, y, z }); return l; }
    for (let i = 0; i < 80; i++) { l.push({ t: i * dt, x, y, z }); vy -= GB * dt; const nx = x + vx * dt, nz = z + vz * dt, q = { x: nx, y: y - .28, z: nz }; this.a.empurra(q, RB); const dx = q.x - nx, dz = q.z - nz, k = hypot(dx, dz); if (k > .003) { const n = (vx * dx + vz * dz) / k; if (n < 0) { vx -= (1 + .62 * T.quica) * n * dx / k; vz -= (1 + .62 * T.quica) * n * dz / k; } } x = q.x; z = q.z; y += vy * dt; const p = this.a.piso(x, z, y, .12) + RB; if (y <= p) { y = p; vy = vy < -1.1 ? -vy * min(.8, .52 * T.quica) : 0; const v = hypot(vx, vz), f = v ? max(0, v - (vy ? .5 : 2.6 * T.atrito * dt)) / v : 0; vx *= f; vz *= f; if (!vy && v < .3) { l.push({ t: (i + 1) * dt, x, y, z }); break; } } }
    return l;
  }
  /* daqui a bola chega na garrafa g com força f, sem bater em nada no caminho? */
  limpo(e, g, f) { const l = hypot(g.x - e.x, g.z - e.z), d0 = max(.3, l - .35), sx = (g.x - e.x) / l, sz = (g.z - e.z) / l, v = (11 + 11 * f) * e.B.v * this.N.forca, t = d0 / v, vy = (.32 - e.y - 1.25 + .5 * GB * t * t) / t, n = Math.ceil(d0 / .3), q = {}; for (let i = 0; i < n - 1; i++) { const k = i / n * t; q.x = e.x + sx * (.35 + v * k); q.z = e.z + sz * (.35 + v * k); q.y = e.y + 1.25 + vy * k - .5 * GB * k * k; const x = q.x, z = q.z; if (q.y < this.a.piso(x, z, q.y + .3, .12) + RB * .5) return false; q.y -= .28; this.a.empurra(q, RB); if (hypot(q.x - x, q.z - z) > .003) return false; } return true; }
  /* onde e quando esta pessoa consegue alcançar a bola */
  chega(e) { const v = CORRE * e.A.corre * (e.humano ? 1 : this.N.passo) * .94, l = this.prever(); for (const p of l) if (p.t >= e.semPega && p.y - e.y < 1.7 && hypot(p.x - e.x, p.z - e.z) - .55 <= v * p.t) return p; const u = l[l.length - 1]; return { t: max(u.t, e.semPega, hypot(u.x - e.x, u.z - e.z) / v), x: u.x, z: u.z }; }
  /* tempo até a bola ameaçar uma garrafa, na conta dos batedores */
  perigo() { const B = this.bola, N = this.N, d = this.time(this.defende); let t = .1, x = B.x, z = B.z; if (!B.dono) { const p = d.map(e => this.chega(e)).sort((a, c) => a.t - c.t)[0]; t = p.t + .25 + N.reage * .4; x = p.x; z = p.z; } const g = min(...this.garrafas.map(g => hypot(g.x - x, g.z - z))); return t + max(0, g - N.longe) / 6.4 + .45 + min(g, N.longe) / (17 * N.forca); }

  /* direção da rebatida: quanto mais difícil, mais direções o bot compara antes de escolher a mais vazia */
  vazio(e) { const c = atan2(this.cx - e.x, this.cz - e.z), n = this.N.reage < .2 ? 7 : this.N.reage < .4 ? 3 : 1, d = this.time(this.defende); let m = c, mm = -1; for (let i = 0; i < n; i++) { const a = c + (random() < .5 ? -1 : 1) * acaso(.12, .95), x = e.x + sin(a) * 15, z = e.z + cos(a) * 15, q = min(...d.map(o => hypot(o.x - x, o.z - z))); if (q > mm) { mm = q; m = a; } } return m; }

  /* ================= BOTS ================= */
  pensa(e, dt) {
    const b = e.bot, i = e.inp, B = this.bola, N = this.N; Object.assign(i, { mx: 0, mz: 0, tiro: false, desl: false, pulo: false }); if (this.fase === 'arruma') return; b.t -= dt;
    const vai = (x, z, folga = .25) => { const d = hypot(x - e.x, z - e.z); if (d < folga) return true; const q = this.rumo(e, x, z, dt); i.mx = q.x; i.mz = q.z; i.desl = d > 1.5 && !e.cansado; return false; }, col = this.gente.find(o => o.eq === e.eq && o !== e);
    if (this.taco(e)) {
      if (this.fase === 'arremesso') return; const aqui = this.garrafas.find(g => this.dentro(e, g));
      /* bola vindo: defende */
      if (aqui && this.vindo(e)) { e.mirar = { x: this.cx - aqui.s * L, y: .5, z: this.cz }; if (this.fase === 'solta') e.mirar = { x: B.x, y: .5, z: B.z }; const f = this.falta(e); if (!b.bateu && f > -1 && f <= b.erro) { b.bateu = true; const an = this.vazio(e) + b.rumo * .12; e.mirar = { x: e.x + sin(an) * 12, y: 1 + random() * 1.2, z: e.z + cos(an) * 12 }; i.tiro = true; } return; }
      if (this.fase === 'voo' || (b.reage -= dt) > 0) return; const lado = (e.de < 0 ? .45 : -.45);
      if (!e.livre) { const g = this.garrafa(-e.de); vai(g.x - g.s * .8, g.z + lado, .3); return; }
      /* livre: corre para o meio ou fica guardando? Com uma pessoa de dupla, o bot acompanha a decisão dela */
      const casa = this.garrafa(e.de), foi = !this.dentro(col, this.garrafa(col.de)) && col.livre; let corre;
      if (col.humano) corre = foi && (col.inp.mx || col.inp.mz || abs(col.x - this.cx) < MEIO + 1);
      else { if (this.tPlano !== this.jog.batidas || (this.tVer = (this.tVer || 0) - dt) <= 0) { this.tVer = .2; this.tPlano = this.jog.batidas; /* dá tempo de bater os tacos e chegar do outro lado? No meio do caminho, desiste se ficou perigoso */ const V = CORRE * .88 * N.passo, meio = max(abs(e.x - this.cx), abs(col.x - this.cx)), falta = (meio + L - 1.3) / V, per = this.perigo(); this.plano = this.plano && !aqui ? per > falta * .95 || meio < 2.2 : per > falta * N.medo * acaso(.92, 1.08); } corre = this.plano && col.livre; }
      b.corre = corre; if (corre) vai(this.cx + e.de * .3, this.cz + lado, .25); else if (vai(casa.x - casa.s * .85, casa.z + e.de * .6, .3)) e.mirar = { x: B.x, y: .5, z: B.z }; return;
    }
    if (this.fase === 'arremesso') { if (B.dono !== e) return; const g = this.garrafa(-this.lado); if (b.t <= 0) { if (!e.carga) { b.f = acaso(.68, .9); e.mirar = { x: g.x, y: acaso(.2, .45), z: g.z + sino() * N.mira }; e.ef = random() < .35 ? (random() < .5 ? -1 : 1) * acaso(1.5, 3.4) : 0; } i.tiro = e.carga < b.f; } return; }
    if (this.fase === 'voo') return; if ((b.reage -= dt * 1.5) > 0) return; const posto = s => vai(this.cx + s * (L + 1.9), this.cz - s * .7, .4), dist = g => hypot(g.x - e.x, g.z - e.z), ve = (o, f = 1.2) => this.a.raio(e.x, e.y + 1.2, e.z, o.x, f, o.z) >= 1;
    /* em quanto tempo um batedor volta a proteger a garrafa */
    const volta = g => min(...this.time(this.bate).map(o => max(0, hypot(o.x - g.x, o.z - g.z) - RODA - .1) / (CORRE * .88 * (o.humano ? 1.1 : N.passo))));
    if (B.dono === e) {
      if (e.carga) { i.tiro = e.carga < b.f; return; } if ((b.pensa -= dt) > 0) return;
      const abertas = this.garrafas.filter(g => !this.guarda(g)).map(g => ({ g, d: dist(g), t: volta(g) })), forca = d => max(N.rapido, min(.85, .3 + d / 22)), chuta = o => { const er = N.alvo * (.35 + o.d / 12); e.mirar = { x: o.g.x + sino() * er, y: .32, z: o.g.z + sino() * er }; b.f = forca(o.d); i.tiro = true; };
      /* dá para derrubar daqui, antes de alguém voltar? */
      const leva = d => forca(d) * .85 + d / ((11 + 11 * forca(d)) * N.forca), boa = abertas.filter(o => o.d < N.longe && o.t > leva(o.d) + .06 && this.limpo(e, o.g, forca(o.d))).sort((a, c) => a.d - c.d)[0]; if (boa) return chuta(boa);
      /* o colega está mais perto de uma garrafa aberta: passa para ele */
      const alvo = abertas.sort((a, c) => (a.d / 6.5 - a.t * .6) - (c.d / 6.5 - c.t * .6))[0], dc = hypot(col.x - e.x, col.z - e.z), passa = () => { e.mirar = { x: col.x, y: 1.1, z: col.z }; b.f = max(.3, min(.85, (dc - 3) / 30)); i.tiro = true; };
      if (alvo && dc > 5 && col.semPega <= 0 && hypot(col.x - alvo.g.x, col.z - alvo.g.z) < 4 && alvo.d > 7 && ve(col)) return passa();
      if (alvo) { vai(alvo.g.x, alvo.g.z, 2.6); return; }
      /* tudo guardado: devolve a bola para uma base */
      const g = this.garrafas.reduce((m, q) => dist(q) < dist(m) ? q : m); if (dist(g) > 8 && this.dentroPosto(col) && col.semPega <= 0 && ve(col)) return passa(); posto(g.s); return;
    }
    /* sem a bola: fica pronto ao lado da garrafa que está aberta ou mais longe da bola. Só troca de lugar se compensar */
    const apoia = () => { const nota = g => (this.guarda(g) ? 0 : 1.6) + hypot(g.x - B.x, g.z - B.z) / 9 - dist(g) / 8 + (b.lado === g.s ? .9 : 0), g = nota(this.garrafas[0]) > nota(this.garrafas[1]) ? this.garrafas[0] : this.garrafas[1]; b.lado = g.s; if (posto(g.s)) e.mirar = { x: B.x, y: 1, z: B.z }; };
    if (B.dono) return apoia();
    /* um só vai buscar, para onde a bola vai estar; o outro apoia */
    const eu = this.chega(e), ele = this.chega(col), parado = col.humano && hypot(col.vx, col.vz) < 1; let vou;
    if (B.passe && B.quem !== e) vou = true; else if (parado) vou = true; else { if (!this.busca || this.busca.eq !== e.eq) this.busca = eu.t <= ele.t ? e : col; else if (this.busca === col && eu.t < ele.t - .4) this.busca = e; else if (this.busca === e && ele.t < eu.t - .4) this.busca = col; vou = this.busca === e; }
    if (vou || eu.t < .35) vai(eu.x, eu.z, .1); else apoia();
  }
  dentroPosto(e) { return this.garrafas.some(g => hypot(e.x - g.x, e.z - g.z) < 3.2); }
}
export const moral = e => e.batidas * 10 + e.derrubou * 50 + e.rebateu * 3 + e.pegou;
