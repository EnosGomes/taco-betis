/* CONTROLE DO WII (Wii Remote com MotionPlus, com ou sem Nunchuk), pela DolphinBar ou por Bluetooth. Só Chrome e Edge de computador.
   Base: skill wii-motionplus-padrao. Aqui ele também calcula para onde o controle aponta no ar (quat), e o taco do boneco copia. */
export const temWii = () => 'hid' in navigator && isSecureContext;
const WII = [{ vendorId: 0x057e, productId: 0x0306 }, { vendorId: 0x057e, productId: 0x0330 }];
const BIT = [['esq', 0, 1], ['dir', 0, 2], ['baixo', 0, 4], ['cima', 0, 8], ['mais', 0, 16], ['dois', 1, 1], ['um', 1, 2], ['b', 1, 4], ['a', 1, 8], ['menos', 1, 16], ['home', 1, 128]];
/* sentido de cada eixo. É igual em todo Wii Remote Plus e MotionPlus (conferido no código do Dolphin), então não precisa calibrar.
   Os giros crescem para a esquerda, para baixo e no sentido anti-horário; a aceleração cresce para a esquerda e para trás.
   Quem tiver um controle diferente inverte na tela de teste. */
const FABRICA = { lado: -1, alto: -1, punho: -1, tomba: 1, frente: -1 };
export const SINAL = { ...FABRICA };
try { const v = JSON.parse(localStorage.getItem('taco-betis-wii')) || {}; for (const k in FABRICA) if (v[k] === 1 || v[k] === -1) SINAL[k] = v[k]; } catch {}
const ZERO = 8000;
const dorme = ms => new Promise(r => setTimeout(r, ms));

const guardaSinal = () => { try { localStorage.setItem('taco-betis-wii', JSON.stringify(SINAL)); } catch {} };
/* inverte um lado: 'lado', 'alto' ou 'punho'. A inclinação medida pelo peso inverte junto */
export function inverte(k) { SINAL[k] *= -1; if (k === 'alto') SINAL.frente *= -1; if (k === 'punho') SINAL.tomba *= -1; guardaSinal(); for (const w of wiis) if (w) { w.quat = [0, 0, 0, 1]; w.nasceu = performance.now(); } }
export const deFabrica = () => { Object.assign(SINAL, FABRICA); guardaSinal(); };
const vezes = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const roda = (q, v) => vezes(vezes(q, [...v, 0]), [-q[0], -q[1], -q[2], q[3]]).slice(0, 3);
export class ControleWii {
  constructor(dev) {
    Object.assign(this, { dev, botoes: {}, giro: { lado: 0, alto: 0, punho: 0 }, mira: { x: 0, y: 0 }, acel: { x: 0, y: 0, z: 1 }, nunchuk: null, temMotion: false, pilhaFraca: false,
      zero: [ZERO, ZERO, ZERO], zeroR: [ZERO, ZERO, ZERO], kL: [.06, .06, .06], kR: [.24, .24, .24], golpes: [], sensivel: 1, quat: [0, 0, 0, 1], vel: 0, nasceu: 0, temZero: false, leituras: 0, porS: 0, cru: [0, 0, 0], visto: 0, motor: 0, pronto: false });
    this.esperas = []; this.fila = Promise.resolve(); this.pico = null; this.descanso = 0; this.parado = null; this.quando = 0;
    this.ouvinte = e => this.le(e.reportId, new Uint8Array(e.data.buffer, e.data.byteOffset, e.data.byteLength));
  }
  // ---------- conversa com o controle ----------
  manda(id, bytes) { // o bit 0 do primeiro byte é sempre o motor
    const vai = () => { const b = Uint8Array.from(bytes); b[0] = b[0] & ~1 | this.motor; return this.dev.sendReport(id, b); };
    const p = this.fila.then(vai); this.fila = p.catch(() => {}); return p;
  }
  espera(id, serve, ms = 600) {
    return new Promise((ok, nao) => {
      const e = { id, serve, ok: d => { clearTimeout(t); ok(d); } }, t = setTimeout(() => { this.esperas = this.esperas.filter(x => x !== e); nao(new Error('sem resposta')); }, ms);
      this.esperas.push(e);
    });
  }
  async escreve(lugar, valor) { // só nos registros (0x04), nunca na memória fixa
    const r = this.espera(0x22, d => d[2] === 0x16);
    r.catch(() => {}); await this.manda(0x16, [4, lugar >> 16 & 255, lugar >> 8 & 255, lugar & 255, 1, valor, ...Array(15).fill(0)]);
    if ((await r)[3]) throw new Error('recusou');
  }
  async lePedaco(lugar, n, registro = true) {
    const r = this.espera(0x21, d => (d[3] << 8 | d[4]) === (lugar & 0xffff));
    r.catch(() => {}); await this.manda(0x17, [registro ? 4 : 0, lugar >> 16 & 255, lugar >> 8 & 255, lugar & 255, 0, n]);
    const d = await r; if (d[2] & 15) throw new Error('não existe');
    return d.slice(5, 5 + n);
  }
  async status() { const r = this.espera(0x20, () => true); r.catch(() => {}); await this.manda(0x15, [0]); return r; }
  modo() { return this.manda(0x12, [4, 0x37]); } // botões, aceleração e extensão, sem parar
  luz(n) { return this.manda(0x11, [16 << n]); }

  // ---------- ligar ----------
  async liga(n = 0) {
    if (!this.dev.opened) await this.dev.open();
    this.dev.addEventListener('inputreport', this.ouvinte);
    await this.status(); // posição vazia da barra falha aqui
    await this.luz(n);
    const c = await this.lePedaco(0x16, 8, false).catch(() => null); // 0 g e 1 g de cada eixo
    this.cal = c && [0, 1, 2].every(i => c[4 + i] - c[i] > 8) ? [0, 1, 2].map(i => [c[i] * 4, (c[4 + i] - c[i]) * 4]) : [[512, 104], [512, 104], [512, 104]];
    await this.ligaMotion(); await this.modo();
    this.pronto = true; this.nasceu = performance.now(); this.treme(200); return this;
  }
  async ligaMotion() {
    this.mexendo = true;
    try {
      await this.escreve(0xa400f0, 0x55).catch(() => {}); // desliga o MotionPlus que já estivesse ligado
      await dorme(100);
      let nun = false;
      if ((await this.status())[2] & 2) { // tem algo no encaixe
        await this.escreve(0xa400f0, 0x55).catch(() => {}); await this.escreve(0xa400fb, 0).catch(() => {});
        const id = await this.lePedaco(0xa400fa, 6).catch(() => null);
        nun = !!id && id[2] === 0xa4 && id[3] === 0x20 && id[4] === 0 && id[5] === 0;
      }
      let id = null;
      for (let i = 0; i < 4 && !id; i++) {
        id = await this.lePedaco(0xa600fa, 6).catch(() => null);
        if (!id || (id[2] !== 0xa6 && id[2] !== 0xa4) || id[5] !== 5) { id = null; await dorme(300); } // a6 = peça externa, a4 = embutido
      }
      if (!id) throw new Error('sem MotionPlus');
      const f1 = await this.lePedaco(0xa60020, 16).catch(() => null), f2 = await this.lePedaco(0xa60030, 16).catch(() => null);
      if (f1 && f2) this.fabrica([...f1, ...f2]);
      let ativo = false;
      for (let i = 0; i < 4 && !ativo; i++) {
        await this.escreve(0xa600f0, 0x55).catch(() => {}); await dorme(50);
        await this.escreve(0xa600fe, nun ? 5 : 4).catch(() => {}); await dorme(400); // 5 = junto com o Nunchuk
        const x = await this.lePedaco(0xa400fa, 6).catch(() => null);
        ativo = !!x && x[2] === 0xa4 && x[4] >= 4 && x[5] === 5;
      }
      if (!ativo) throw new Error('não ligou');
      this.temMotion = true; this.comNunchuk = nun; if (!nun) this.nunchuk = null;
      await dorme(100);
    } catch { this.temMotion = false; }
    this.mexendo = false;
  }
  fabrica(b) { // zero e escala do sensor, na ordem lado, alto, punho
    const bloco = o => { const u = i => (b[o + i] << 8 | b[o + i + 1]) / 4; return { z: [u(0), u(4), u(2)], e: [u(6), u(10), u(8)], g: b[o + 12] * 6 }; };
    const R = bloco(0), L = bloco(16), t = [...R.z, ...L.z].sort((x, y) => x - y), meio = (t[2] + t[3]) / 2, bom = z => Math.abs(z - meio) < 625;
    const acerta = (A, B) => A.z.map((v, i) => bom(v) ? v : bom(B.z[i]) ? B.z[i] : meio); // troca o zero que destoa
    const zR = acerta(R, L), zL = acerta(L, R), k = (A, z) => A.e.map((v, i) => A.g / Math.abs(v - z[i])), kR = k(R, zR), kL = k(L, zL);
    if (!kR.every(v => v > .1 && v < .5) || !kL.every(v => v > .025 && v < .115)) return; // números sem sentido: fica com o padrão
    Object.assign(this, { zeroR: zR, kR, kL }); if (!this.temZero) this.zero = zL;
  }
  desliga() { this.dev.removeEventListener('inputreport', this.ouvinte); this.pronto = false; return this.dev.close().catch(() => {}); }
  treme(ms = 150) { this.motor = 1; this.manda(0x10, [0]).catch(() => {}); clearTimeout(this.tMotor); this.tMotor = setTimeout(() => { this.motor = 0; this.manda(0x10, [0]).catch(() => {}); }, ms); }
  /* aqui passa a ser "para a frente": zera a mira e o rumo do taco, sem mexer na inclinação */
  centro() { this.mira.x = this.mira.y = 0; const f = roda(this.quat, [0, 0, -1]); if (Math.hypot(f[0], f[2]) < .25) return; /* em pé não dá para saber para onde é a frente */ const a = Math.atan2(f[0], -f[2]) / 2; this.quat = vezes([0, Math.sin(a), 0, Math.cos(a)], this.quat); }
  /* posição no ar: soma o giro e usa o peso (a gravidade) para não entortar com o tempo. x direita, y cima, z para trás */
  posiciona(dt) {
    const G = this.giro, a = this.acel, k = Math.PI / 360 * dt; let q = vezes(this.quat, [G.alto * k, -G.lado * k, -G.punho * k, 1]);
    const n = Math.hypot(a.x, a.y, a.z); this.vel = Math.hypot(G.lado, G.alto, G.punho);
    const novo = performance.now() - this.nasceu < 900; /* acabou de ligar: pega a inclinação na hora */
    if (n > .8 && n < 1.2 && this.vel < (novo ? 400 : 130)) { const m = roda(q, [-a.x * SINAL.tomba / n, a.z / n, -a.y * SINAL.frente / n]), f = Math.min(1, dt * (novo ? 12 : 2.5)) / 2; q = vezes([-m[2] * f, 0, m[0] * f, 1], q); }
    /* o rumo escorrega aos poucos em todo sensor de giro. Quase parado e quase de frente, volta devagar para o centro */
    if (this.vel < 60) { const d = roda(q, [0, 0, -1]), e = Math.atan2(d[0], -d[2]); if (Math.hypot(d[0], d[2]) > .4 && Math.abs(e) < .6) q = vezes([0, e * dt * .1, 0, 1], q); this.mira.x *= 1 - dt * .08; }
    const l = Math.hypot(...q); this.quat = q.map(v => v / l);
  }
  get ligado() { return this.pronto && performance.now() - this.visto < 2500; }

  // ---------- o que chega ----------
  le(id, d) {
    const agora = performance.now(); this.visto = agora;
    if (d.length >= 2) for (const [n, i, m] of BIT) this.botoes[n] = !!(d[i] & m);
    const e = this.esperas.find(x => x.id === id && x.serve(d));
    if (e) { this.esperas = this.esperas.filter(x => x !== e); e.ok(d.slice()); }
    if (id === 0x20) { this.pilhaFraca = !!(d[2] & 1); if (!e && this.pronto && !this.mexendo) this.modo().catch(() => {}); return; } // sem isto ele para de mandar
    if (id !== 0x37 || d.length < 21) return;
    const cru = [d[2] << 2 | d[0] >> 5 & 3, d[3] << 2 | (d[1] >> 5 & 1) << 1, d[4] << 2 | (d[1] >> 6 & 1) << 1];
    ['x', 'y', 'z'].forEach((k, i) => { this.acel[k] = (cru[i] - this.cal[i][0]) / this.cal[i][1]; });
    if (++this.leituras && agora - (this.contaT || 0) > 1000) { this.porS = this.leituras; this.leituras = 0; this.contaT = agora; }
    const x = d.subarray(15, 21); if (!this.temMotion && !this.mexendo) this.semGiro(agora);
    if (!this.temMotion || this.mexendo) return;
    if (!(x[5] & 2)) { // vez do Nunchuk
      if (this.comNunchuk) this.nunchuk = { x: eixo(x[0]), y: eixo(x[1]), z: !(x[5] & 4), c: !(x[5] & 8) };
      return;
    }
    if (!!(x[4] & 1) !== this.comNunchuk) { // encaixou ou tirou o Nunchuk
      if (++this.mudou > 40) { this.mudou = 0; this.ligaMotion().then(() => { this.mudou = NaN; return this.modo(); }).catch(() => {}); } // NaN: acessório desconhecido, não insiste
    } else this.mudou = 0;
    this.gira([x[0] | x[3] >> 2 << 8, x[2] | x[5] >> 2 << 8, x[1] | x[4] >> 2 << 8], [x[3] & 2, x[3] & 1, x[4] & 2], agora);
  }
  gira(v, lento, agora) { // ordem: lado, alto, punho
    const dt = Math.min(.05, (agora - this.quando) / 1000 || 0); this.quando = agora; this.cru = v; this.acertaZero(v, lento, agora);
    const g = v.map((n, i) => { const r = lento[i] ? (n - this.zero[i]) * this.kL[i] : (n - this.zeroR[i]) * this.kR[i]; return Math.abs(r) < .6 ? 0 : r; });
    const G = this.giro; G.lado = g[0] * SINAL.lado; G.alto = g[1] * SINAL.alto; G.punho = g[2] * SINAL.punho;
    // controle virado de lado: gira a mira junto
    const a = this.acel, t = Math.hypot(a.x, a.z) > .4 ? Math.atan2(a.x * SINAL.tomba, a.z) : 0, c = Math.cos(t), s = Math.sin(t);
    this.mira.x = Math.max(-60, Math.min(60, this.mira.x + (G.lado * c + G.alto * s) * dt));
    this.mira.y = Math.max(-45, Math.min(45, this.mira.y + (G.alto * c - G.lado * s) * dt));
    this.posiciona(dt); this.balanca(agora);
  }
  /* zero do sensor: meio segundo com o controle quieto basta. Olha a média e o tremido, então chiado, mesa que vibra ou número de fábrica errado não travam */
  acertaZero(v, lento, agora) {
    const a = this.acel, A = [a.x, a.y, a.z]; let j = this.janela;
    if (!lento.every(Boolean)) { this.janela = null; this.firme = 0; return; }
    if (!j) { this.janela = { t: agora, n: 1, s: [...v], q: v.map(x => x * x), lo: [...A], hi: [...A] }; return; }
    j.n++; v.forEach((x, i) => { j.s[i] += x; j.q[i] += x * x; }); A.forEach((x, i) => { j.lo[i] = Math.min(j.lo[i], x); j.hi[i] = Math.max(j.hi[i], x); });
    if (agora - j.t < 500 || j.n < 15) return; this.janela = null;
    const m = j.s.map(x => x / j.n), treme = Math.max(...j.q.map((x, i) => Math.sqrt(Math.max(0, x / j.n - m[i] * m[i])))), mexe = Math.max(...j.hi.map((x, i) => x - j.lo[i]));
    if (treme > 30 || mexe > .16 || m.some(x => x < 3500 || x > 12500)) { this.firme = 0; return; }
    this.firme = (this.firme || 0) + 1; const longe = Math.max(...m.map((x, i) => Math.abs(x - this.zero[i])));
    /* muito longe do zero atual? Só aceita se ficou firme por mais tempo: ninguém gira a mão tão certinho */ if (this.temZero && longe > 200 && this.firme < 3) return;
    const k = this.temZero && longe < 200 ? .5 : 1; this.zero = this.zero.map((z, i) => z + (m[i] - z) * k); this.zeroR = this.zeroR.map((z, i) => Math.abs(z - this.zero[i]) > 150 ? this.zero[i] : z); if (!this.temZero) { this.temZero = true; this.centro(); }
  }
  /* sem MotionPlus: o tranco do balanço ainda dá para sentir pela aceleração */
  semGiro(agora) { const a = this.acel, n = Math.hypot(a.x, a.y, a.z), G = this.giro; G.lado = G.alto = G.punho = 0; const dt = Math.min(.05, (agora - this.quando) / 1000 || 0); this.quando = agora; this.posiciona(dt); if (n * this.sensivel > 2.3 && agora > this.descanso) { this.descanso = agora + 450; this.golpes.push({ forca: Math.min(1, .4 + (n - 2.3) / 4), para: 'direita', efeito: 0, quando: agora }); } }
  balanca(agora) {
    const G = this.giro, vel = Math.hypot(G.lado, G.alto, G.punho) * this.sensivel;
    if (!this.pico) { if (vel > 200 && agora > this.descanso) this.pico = { vel, G: { ...G }, desde: agora }; return; }
    if (vel > this.pico.vel) { this.pico.vel = vel; this.pico.G = { ...G }; }
    if (vel > this.pico.vel * .85 && agora - this.pico.desde < 200) return; // ainda subindo
    const P = this.pico.G, deLado = Math.abs(P.lado) > Math.abs(P.alto);
    const para = deLado ? (P.lado > 0 ? 'direita' : 'esquerda') : (P.alto > 0 ? 'cima' : 'baixo'), volta = { direita: 'esquerda', esquerda: 'direita', cima: 'baixo', baixo: 'cima' }[para], u = this.ultimo;
    /* o braço voltando não é outro golpe. Mas se o segundo veio mais forte, o primeiro é que era o preparo */
    if (u && agora - u.quando < 600 && u.para === volta && this.pico.vel < u.vel * 1.15) { this.pico = null; this.descanso = agora + 150; return; }
    this.ultimo = { para, vel: this.pico.vel, quando: agora };
    this.golpes.push({ forca: Math.min(1, .3 + (this.pico.vel - 200) / 850), para, efeito: Math.max(-1, Math.min(1, P.punho / 500)), quando: agora });
    this.pico = null; this.descanso = agora + 250;
  }
  tiraGolpe() { const g = this.golpes.shift(); this.golpes.length = 0; return g && performance.now() - g.quando < 300 ? g : null; }
}
const eixo = b => { const v = (b - 128) / 95; return Math.abs(v) < .2 ? 0 : Math.max(-1, Math.min(1, v)); };

export const wiis = []; // posição 0 é o w1
export async function entraWii(dev) {
  const velho = wiis.find(w => w?.dev === dev); if (velho) await velho.desliga();
  const n = velho ? wiis.indexOf(velho) : [0, 1, 2, 3].find(i => !wiis[i]?.ligado); if (n === undefined) return null;
  const w = new ControleWii(dev);
  try { await w.liga(n); } catch (e) { await w.desliga(); throw e; } // na tela: "O controle não respondeu. Aperte SYNC e tente de novo."
  wiis[n] = w; return 'w' + (n + 1);
}
// chamar no clique do botão. Devolve null se a pessoa fechou a lista
export async function conectaWii(aviso = () => {}) {
  const devs = await navigator.hid.requestDevice({ filters: WII }), fim = performance.now() + 45000;
  if (!devs.length) return null;
  while (performance.now() < fim) { // a barra mostra 4 posições: fica com a primeira livre que responder
    for (const d of devs) {
      if (wiis.some(w => w?.dev === d && w.ligado)) continue;
      try { return await entraWii(d); } catch (e) { if (/open/i.test(e.message)) throw e; } // sem acesso: no Ubuntu falta a regra udev
    }
    aviso('Aperte um botão do controle'); await dorme(700);
  }
  throw new Error('sem resposta');
}
// volta com os que já foram liberados, sem perguntar. Um de cada vez, para a barra não se confundir
let voltando = false;
export async function voltaWii() {
  if (voltando || !temWii()) return 0; voltando = true; let n = 0;
  try { for (const d of await navigator.hid.getDevices()) if (WII.some(f => f.vendorId === d.vendorId && f.productId === d.productId) && !wiis.some(w => w?.dev === d && w.ligado) && wiis.filter(w => w?.ligado).length < 4) await entraWii(d).then(x => { n += !!x; }, () => {}); } catch {}
  voltando = false; return n;
}
/* cada controle ligado vira um controle comum para os menus: A confirma, B volta, + pausa, setas ou alavanca do Nunchuk andam. Índice 201 a 204 */
export const padsWii = () => wiis.map((w, i) => { if (!w?.ligado) return null; const b = w.botoes, n = w.nunchuk, v = Array(16).fill(0), p = (k, x) => { if (x) v[k] = 1; }; p(0, b.a); p(1, b.b); p(5, b.um); p(8, b.menos); p(9, b.mais); p(12, b.cima); p(13, b.baixo); p(14, b.esq); p(15, b.dir); return { index: 201 + i, id: 'Controle do Wii ' + (i + 1), marca: 'wii', wii: w, axes: [n?.x || 0, -(n?.y || 0), 0, 0], buttons: v.map(value => ({ value })) }; }).filter(Boolean);

