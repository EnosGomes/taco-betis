/* ARENA: monta o mapa (o mesmo formato do Esconde-Esconde) e responde: onde piso? bate em quê? qual o caminho? */
import * as THREE from 'three';
import { Molde, PECAS, semear, sorte } from './pecas.js';
import { RUA, JEITO } from './casas.js';
import { cachoFolhas, letreiro } from './texturas.js';
import { capim } from './capim.js';
import { estadio } from './estadio.js';
const CEL = .5; export const RAIO = .34, vento = { value: 0 };
/* peças novas, só desta brincadeira */
const NOVAS = {
  /* tonel de tinta: chegue perto e a mochila enche */
  tonel(m, o, k) { m.tp('madeira'); m.cil('#9a6a3e', 0, .5, 0, .5, 1, .5); m.cil('#a87646', 0, .5, 0, .56, .62, .56); m.tp('lata'); for (const y of [.12, .34, .66, .9]) m.add(new THREE.TorusGeometry(y > .2 && y < .8 ? .565 : .515, .024, 8, 34), '#565d68', 0, y, 0, Math.PI / 2); m.add(new THREE.TorusGeometry(.47, .05, 10, 34), '#c98f55', 0, 1.01, 0, Math.PI / 2); m.tp('vidro').cil('#eafcff', 0, .985, 0, .45, .03, .45); m.tp('lata'); m.cil('#e0b13c', 0, .3, .62, .04, .2, .04, Math.PI / 2); m.cil('#e0b13c', 0, .25, .71, .03, .1, .035); m.caixa('#d9432f', 0, .37, .64, .15, .03, .04); m.tp('liso').add(new THREE.RingGeometry(1.86, 2.02, 56).rotateX(-Math.PI / 2), '#ffffff', 0, .03, 0); k.bloco({ w: .9, d: .9, h: 1.03 }); },
  pulaPula(m, o, k) { m.tp('lata'); m.add(new THREE.TorusGeometry(1.15, .07, 10, 36), '#1f5fd0', 0, .3, 0, Math.PI / 2); m.tp('pano'); m.add(new THREE.TorusGeometry(1.02, .11, 8, 36), '#ffc93c', 0, .31, 0, Math.PI / 2, 0, 0, 1, 1, .45); m.cil('#23202c', 0, .3, 0, .95, .03, .95, 0, 0, 32); m.tp('lata'); for (let i = 0; i < 6; i++) { const a = i * 1.047; m.cil('#c9c4ba', Math.cos(a) * 1.12, .14, Math.sin(a) * 1.12, .04, .28); } k.bloco({ w: 1.7, d: 1.7, h: .32 }); }
};
export class Arena {
  constructor(mapa, cena, mat, leve, matSolto) {
    this.matSolto = matSolto; this.portas = [];
    semear(1234); this.mapa = mapa; [this.W, this.D] = mapa.tamanho; this.blocos = []; this.pulos = []; this.toneis = []; this.postes = []; this.grupo = new THREE.Group(); cena.add(this.grupo);
    const geral = new Molde(), copas = []; for (const q of mapa.pecas) this.por(geral, q, copas);
    for (const c of mapa.chao) if (c[0] === 'agua') this.blocos.push(bl(c[1], c[2], c[3] * .82, c[4] * .82, 0, .1, false, true, { topo: Infinity }));
    if (mapa.fundo === 'estadio') { this.viva = estadio(this, geral, bl, leve); const g = geral.malha(mat); this.grupo.add(g); }
    else { this.borda(geral, copas); geral.m.identity(); this.chao(geral, mat); const g = geral.malha(mat); this.grupo.add(g); this.fundo(mat, copas); this.folhas(copas, mat); this.mato(leve); }
    this.malhaCaminho(); this.sorteiaPortas();
  }
  por(m, [nome, x, z, giro = 0, op = {}], copas) {
    const rot = giro * Math.PI / 180, co = Math.cos(rot), si = Math.sin(rot), nada = () => {}, f = NOVAS[nome] || PECAS[nome]; if (!f) throw new Error('Peça desconhecida: ' + nome);
    m.m.makeRotationY(rot).setPosition(x, 0, z); m.t = 0; m.fixo = false; if (nome === 'casa' || nome === 'muro' || nome === 'venda') m.tp('reboco', false); else if (JEITO[nome]) m.tp(JEITO[nome], nome === 'tijolos');
    f(m, op, { solta: nada, esconde: nada, porta: o => this.abertura(o, x, z, rot, false), janela: o => this.abertura(o, x, z, rot, true), copa: () => copas.push(nome === 'mangueira' ? [x, 4.9, z, 3, '#4f8f3c', '#f2a02c'] : [x, 4, z, 1.9, '#6fae4a', '#e6d256']),
      bloco: b => { const a = b.x || 0, c = b.z || 0; this.blocos.push(bl(x + a * co + c * si, z - a * si + c * co, b.w, b.d, rot, b.h, !!b.anda, !!b.ve, b)); } });
    if (nome === 'poste') this.postes.push({ x: x + 1.4 * si, y: 5.18, z: z + 1.4 * co }); if (nome === 'pulaPula') this.pulos.push({ x, z }); if (nome === 'tonel') this.toneis.push({ x, z }); m.fixo = false;
  }
  /* porta (uma folha) ou janela (duas folhas) que gira de verdade e, fechada, barra gente e tinta */
  abertura(o, px, pz, rot, janela) {
    const co = Math.cos(rot), si = Math.sin(rot), poe = (x, z) => [px + x * co + z * si, pz - x * si + z * co], [x, z] = poe(o.x, o.z), y0 = janela ? o.de : 0, h = janela ? o.ate : o.h, b = bl(x, z, o.w, .16, rot, h, false, !janela && !!o.ripas, { y0, topo: Infinity }), folhas = []; b.off = true; this.blocos.push(b);
    for (const s of janela ? [-1, 1] : [-1]) { const g = new THREE.Group(), m = new Molde(), w = janela ? o.w / 2 - .01 : o.w, alt = h - y0 - .03, d = -s; m.tp('madeira');
      if (janela) { m.caixa(o.cor, d * w / 2, alt / 2, 0, w, alt, .05); for (let l = 0; l < 5; l++) m.caixa(o.faixa, d * w / 2, .17 + l * (alt - .3) / 4, 0, w - .13, .05, .075); m.tp('lata').bola('#d8b45a', d * (w - .07), alt / 2, o.s * .045, .022); }
      else if (o.ripas) { for (let l = 0; l < 6; l++) m.caixa(o.cor, d * (.06 + l * (w - .12) / 5), alt / 2, 0, .09, alt, .04); for (const y of [.25, alt - .3]) m.caixa('#a8743f', d * w / 2, y, .03, w, .09, .04); }
      else { m.caixa(o.cor, d * w / 2, alt / 2, 0, w, alt, .07); for (const y of [.55, 1.45]) for (const q of [-.045, .045]) m.caixa('#a5683c', d * w / 2, y, q, w - .32, .68, .02); m.tp('lata'); for (const q of [-.075, .075]) { m.bola('#e8c15a', d * (w - .13), 1.02, q, .042, .042, .042, 2); m.cil('#c79a35', d * (w - .13), 1.02, q * .7, .018, .05, .018, Math.PI / 2); } }
      const [hx, hz] = poe(o.x + s * o.w / 2, o.z + (janela ? o.s * .13 : 0)); g.position.set(hx, y0 + .02, hz); g.rotation.y = rot; g.add(m.malha(this.matSolto)); this.grupo.add(g); folhas.push({ g, gira: janela ? s * o.s * 2.9 : 1.75 }); }
    this.portas.push({ x, z, rot, b, folhas, janela, aberta: true, v: 1, w: o.w });
  }
  poePorta(p, aberta, ja) { p.aberta = aberta; p.b.off = aberta; if (ja) p.v = aberta ? 1 : 0; p.mexe = true; }
  sorteiaPortas() { for (const p of this.portas) this.poePorta(p, Math.random() < (p.janela ? .6 : .4), true); this.anima(0); }
  /* a porta ou janela ao alcance de quem está em (x, z) olhando para r */
  portaPerto(x, y, z, r, alcance = 1.7) { let m = null, md = alcance; if (y > 1.2) return null; for (const p of this.portas) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < md && (d < .75 || (dx * Math.sin(r) + dz * Math.cos(r)) / d > .2)) { md = d; m = p; } } return m; }
  anima(dt) { for (const p of this.portas) { if (!p.mexe) continue; const a = p.aberta ? 1 : 0; p.v += (a - p.v) * Math.min(1, dt * 9); if (Math.abs(a - p.v) < .004) { p.v = a; p.mexe = false; } for (const f of p.folhas) f.g.rotation.y = p.rot + f.gira * p.v; } }
  borda(m, copas) {
    const { W, D } = this, mato = this.mapa.fundo === 'mato'; let mk = 0;
    const fila = (x, z, w, r) => { m.m.makeRotationY(r).setPosition(x, 0, z); if (mato) { m.tp('madeira'); for (let i = 0; i <= w; i += 2) m.cil('#8c6239', i - w / 2, .6, 0, .09, 1.2, .08); for (const y of [.4, .75, 1.05]) m.caixa('#a87a4b', 0, y, 0, w, .07, .05); } else { m.tp('reboco'); m.caixa(['#d9b792', '#cfa07a', '#c9b48a', '#d8a890'][mk++ % 4], 0, 1.1, 0, w, 2.2, .3); m.tp('concreto').caixa('#9c6f52', 0, 2.24, 0, w, .12, .45); } };
    fila(0, D / 2, W, 0); fila(0, -D / 2, W, 0); fila(W / 2, 0, D, Math.PI / 2); fila(-W / 2, 0, D, Math.PI / 2);
    if (mato) for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, ex = Math.cos(a), ez = Math.sin(a), r = 4 + (i % 3) * 5 + sorte() * 3, f = Math.min((W / 2 + r) / Math.abs(ex || 1e-6), (D / 2 + r) / Math.abs(ez || 1e-6)); copas.push([ex * f, 4.4 + sorte() * 1.5, ez * f, 2.4 + sorte() * 1, ['#4f8f3c', '#5c9a45', '#6fae4a'][i % 3], i % 4 ? null : '#f2a02c', true]); }
  }
  /* cada trecho do chão com seu material: asfalto, terra, ladrilho, capim */
  chao(m, mat) {
    const p = (w, d, x, y, z, cor, tipo) => { m.tp(tipo).add(new THREE.PlaneGeometry(w, d, Math.ceil(w / 4), Math.ceil(d / 4)).rotateX(-Math.PI / 2), cor, x, y, z, 0, 0, 0, 1, 1, 1, 0); }, { W, D } = this, verde = this.mapa.fundo === 'mato';
    p(340, 340, 0, -.05, 0, verde ? '#7f9a4c' : '#a97f55', 'terra'); p(W, D, 0, 0, 0, verde ? '#86a04e' : '#b98a5c', 'terra'); let y = 0;
    for (const [t, x, z, w, d] of this.mapa.chao) { y += .003; if (t === 'rua') { p(w, d, x, y, z, '#8b8982', 'asfalto'); for (let i = -w / 2 + 1.5; i < w / 2; i += 4) p(1.8, .13, x + i, y + .003, z, '#f4edda', 'concreto'); } else if (t === 'calcada') { p(w, d, x, y, z, '#d9ccb6', 'ladrilho'); for (const s of [-1, 1]) if (Math.abs(z + s * d / 2) < 4.2) p(w, .16, x, y + .004, z + s * (d / 2 - .06), '#ffd23f', 'concreto'); } else if (t === 'grama') p(w, d, x, y, z, '#7d9a48', 'terra'); else if (t === 'terra') p(w, d, x, y, z, '#c4925f', 'terra'); else if (t === 'roca') p(w, d, x, y, z, '#8a5f3c', 'terra'); else if (t === 'agua') { m.tp('vidro').add(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), '#3f8fae', x, y + .01, z, 0, 0, 0, w * .47, 1, d * .47, 0); m.tp('concreto'); for (let i = 0; i < 26; i++) { const a = i * .2417; m.bola('#b7aa98', x + Math.cos(a) * w * .47, .05, z + Math.sin(a) * d * .47, .28 + sorte() * .16, .2, .28); } } else if (t === 'amarelinha') for (let i = 0; i < 7; i++) for (const s of i % 2 ? [-.36, .36] : [0]) p(.6, .6, x - w / 2 + .5 + i * .78, y, z + s, ['#fff6e2', '#ffd23f', '#f58fa8'][i % 3], 'concreto'); }
  }
  fundo(mat, copas) {
    const m = new Molde(), { W, D } = this, nada = () => {}, k = { solta: nada, bloco: nada, esconde: nada, copa: nada, porta: nada }, cores = ['#e8788a', '#f0b63c', '#3f9fb5', '#f3ead6', '#8fbf6a', '#e06a3a', '#7d8fd0'], topo = ['platibanda', 'telhado', 'laje'];
    if (this.mapa.fundo === 'cidade') {
      let i = 0; const poe = (x, z, r) => { m.m.makeRotationY(r).setPosition(x, 0, z); m.t = 0; m.fixo = false; RUA.casa(m, { w: 9, d: 7, and: 1 + (i * 7 % 3 ? 1 : 0), cor: cores[i % 7], faixa: i % 2 ? '#fff1da' : '#ffe6b8', topo: topo[i % 3], esq: ['#2f6b4a', '#2c5f8a', '#c4452f', '#8a5230'][i % 4], varanda: i % 3 === 1, flor: i % 2 === 0, ar: i % 4 === 1 }, k); i++; };
      for (let x = -W / 2 - 4; x <= W / 2 + 5; x += 9.3) { poe(x, -D / 2 - 5, 0); poe(x, D / 2 + 5, Math.PI); } for (let z = -D / 2 + 4; z < D / 2; z += 9.3) { poe(-W / 2 - 5, z, Math.PI / 2); poe(W / 2 + 5, z, -Math.PI / 2); }
      const alto = (x, z) => { const q = Math.max(0, 1 - Math.hypot(x / 100, (z + 125) / 74)); return 40 * q * q * (3 - 2 * q); }; for (let i = 0; i < 150; i++) { const x = (sorte() - .5) * 180, z = -58 - sorte() * 66, y = alto(x, z); m.m.makeRotationY((sorte() - .5) * .5).setPosition(x, y, z); RUA.barraco(m, { w: 4 + sorte() * 3, d: 4 + sorte() * 2, h: 2.9 * (1 + (sorte() * 3 | 0)), cor: cores[i % 7], tij: i % 9 > 6 }); }
      m.m.identity(); const g = new THREE.PlaneGeometry(260, 150, 50, 34).rotateX(-Math.PI / 2).translate(0, 0, -118), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, alto(P.getX(i), P.getZ(i)) - .4); g.computeVertexNormals(); m.tp('terra').add(g, '#7f9a55', 0, 0, 0, 0, 0, 0, 1, 1, 1, .2);
      for (let i = 0; i < 16; i++) copas.push([(i % 2 ? 1 : -1) * (W / 2 + 13 + sorte() * 6), 5.4, -26 + i * 3.6, 2.8, '#5c9a45', null, true]);
    } else { m.tp('folha'); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; m.bola(i % 2 ? '#6f9a5a' : '#7fa868', Math.cos(a) * 125, -8, Math.sin(a) * 125, 42, 18 + sorte() * 12, 32, 2); } }
    m.m.identity(); if (m.p.length) { const q = m.malha(mat); q.castShadow = false; this.grupo.add(q); }
    if (this.mapa.placa) { const [t, s, x, y, z, r, w] = this.mapa.placa, q = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 7), new THREE.MeshStandardMaterial({ map: letreiro(t, '#fff6e2', '#c4452f', w, w / 7, s), roughness: .7 })); q.position.set(x, y, z); q.rotation.y = r; this.grupo.add(q); }
  }
  /* copa de folhas viradas para fora, que balança com o vento */
  folhas(copas, mat) {
    const tr = new Molde(), p = [], n = [], u = [], c = [], cor = new THREE.Color(), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (const [x, y, z, r, tom, fruta, longe] of copas) { if (longe) { tr.tp('madeira').cil('#7a5538', x, y / 2, z, .3, y, .2); }
      cor.set(tom); const bol = [[0, 0, 0, 1]]; for (let i = 0; i < 5; i++) { const a = i * 1.257 + x; bol.push([Math.cos(a) * r * .58, sorte() * r * .3 - r * .12, Math.sin(a) * r * .58, .62]); }
      for (const [bx, by, bz, k] of bol) { const N = (longe ? 26 : 56) * k * k + 9; for (let i = 0; i < N; i++) { const h = 1 - (i + .5) / N * 1.75, w = Math.sqrt(Math.max(0, 1 - h * h)), a = i * 2.399, R = r * .68 * k, X = x + bx + Math.cos(a) * w * R, Y = y + by + h * R * .82, Z = z + bz + Math.sin(a) * w * R, s = (longe ? .8 : .5) + sorte() * .24, l = (.62 + (h + .75) * .24) * (.9 + sorte() * .24), nx = X - x, ny = Y - y + .5, nz = Z - z, L = Math.hypot(nx, ny, nz) || 1; q.setFromEuler(e.set(sorte() * 6, sorte() * 6, sorte() * 6)); for (const [A, B] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(A * s, B * s, 0).applyQuaternion(q); p.push(X + v.x, Y + v.y, Z + v.z); n.push(nx / L, ny / L, nz / L); u.push((A + 1) / 2, (B + 1) / 2); c.push(cor.r * l, cor.g * l, cor.b * l); } } }
      if (fruta && !longe) { tr.tp('pele'); for (let i = 0; i < 16; i++) { const a = i * 2.4; tr.bola(fruta, x + Math.cos(a) * r * (.75 + sorte() * .3), y - r * .4 + sorte() * r * .5, z + Math.sin(a) * r * (.75 + sorte() * .3), .1, .13, .1); } } }
    if (tr.p.length) this.grupo.add(tr.malha(mat)); if (!p.length) return; const g = new THREE.BufferGeometry(); for (const [k, a, t] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, t));
    const mf = new THREE.MeshStandardMaterial({ map: cachoFolhas(), vertexColors: true, alphaTest: .42, side: THREE.DoubleSide, roughness: .85, envMapIntensity: .5, emissive: '#2c4a12', emissiveIntensity: .18 });
    mf.onBeforeCompile = s => { s.uniforms.vento = vento; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float vento;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.x+=sin(vento*1.3+position.x*.7+position.y)*.06;transformed.y+=sin(vento*2.1+position.z*2.)*.02;'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); };
    const f = new THREE.Mesh(g, mf); f.castShadow = f.receiveShadow = true; this.grupo.add(f);
  }
  mato(leve) {
    const { W, D } = this, l = [], tudo = this.mapa.fundo === 'mato', n = Math.round(W * D * (tudo ? 4.5 : 9) * (leve ? .4 : 1) * Math.min(1, 2600 / (W * D)) ** .5), dentro = ([, x, z, w, d], X, Z) => Math.abs(X - x) < w / 2 && Math.abs(Z - z) < d / 2;
    for (let i = 0; i < n; i++) { const x = (sorte() - .5) * (W - .8), z = (sorte() - .5) * (D - .8); let t = tudo ? 'grama' : ''; for (const c of this.mapa.chao) if (dentro(c, x, z)) t = c[0]; if (t === 'grama' && !this.solido(x, z)) l.push([x, z, .01]); } if (l.length) { this.capim = capim(l, vento); this.capim.total = l.length; this.grupo.add(this.capim); }
  }
  /* há algo sólido apoiado no chão aqui? (não vale ponto) */
  solido(x, z) { if (Math.abs(x) > this.W / 2 - .3 || Math.abs(z) > this.D / 2 - .3) return true; for (const b of this.blocos) { if (b.off || b.anda || b.y0 > .3 || b.topo < .4) continue; const dx = x - b.x, dz = z - b.z; if (Math.abs(dx * b.co - dz * b.si) < b.hw && Math.abs(dx * b.si + dz * b.co) < b.hd) return true; } return false; }
  altura(b, x, z) { if (!b.agua) return b.topo; const lz = (x - b.x) * b.si + (z - b.z) * b.co; return b.topo + b.agua * Math.max(0, 1 - Math.abs(lz) / b.hd); }
  piso(x, z, y, degrau = .45) { let m = 0; for (const b of this.blocos) { if (b.off || b.anda || b.topo === Infinity) continue; const dx = x - b.x, dz = z - b.z; if (dx * dx + dz * dz > (b.R + .2) ** 2 || Math.abs(dx * b.co - dz * b.si) > b.hw + .13 || Math.abs(dx * b.si + dz * b.co) > b.hd + .13) continue; const t = this.altura(b, x, z); if (t <= y + degrau && t > m) m = t; } return m; }
  /* tira p de dentro dos sólidos; devolve no que bateu, para subir na beirada */
  empurra(p, r = RAIO) { let bateu = null; const y = p.y || 0;
    for (let v = 0; v < 2; v++) for (const b of this.blocos) { if (b.off) continue; const dx = p.x - b.x, dz = p.z - b.z; if (dx * dx + dz * dz > (b.R + r) ** 2 || b.anda || b.y0 >= y + 1.25 || (b.topo === Infinity && y >= b.h) || (b.topo !== Infinity && !b.agua && b.topo <= y + .35)) continue;
      let lx = dx * b.co - dz * b.si, lz = dx * b.si + dz * b.co; const qx = Math.max(-b.hw, Math.min(b.hw, lx)), qz = Math.max(-b.hd, Math.min(b.hd, lz)), ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez); if (d >= r) continue; const wx = b.x + qx * b.co + qz * b.si, wz = b.z - qx * b.si + qz * b.co, tp = this.altura(b, wx, wz); if (b.agua && tp <= y + .4) continue; if (!bateu || tp < bateu.topo) bateu = { topo: tp, x: wx, z: wz };
      if (d < 1e-5) { const fx = b.hw - Math.abs(lx), fz = b.hd - Math.abs(lz); if (fx < fz) lx = Math.sign(lx || 1) * (b.hw + r); else lz = Math.sign(lz || 1) * (b.hd + r); } else { lx = qx + ex / d * r; lz = qz + ez / d * r; }
      p.x = b.x + lx * b.co + lz * b.si; p.z = b.z - lx * b.si + lz * b.co; }
    p.x = Math.max(-this.W / 2 + .6, Math.min(this.W / 2 - .6, p.x)); p.z = Math.max(-this.D / 2 + .6, Math.min(this.D / 2 - .6, p.z)); return bateu;
  }
  /* 1 = livre; menor = onde bateu. modo: 'ver' (folha e lençol tampam), 'cam', 'tinta' (bate em tudo que é duro) */
  raio(ax, ay, az, bx, by, bz, modo = 'tinta') {
    let menor = 1; const vx = bx - ax, vz = bz - az, mx = (ax + bx) / 2, mz = (az + bz) / 2, L = Math.hypot(vx, vz) / 2;
    for (const b of this.blocos) { if (b.off) continue; const ex = mx - b.x, ez = mz - b.z, q = b.R + L; if (ex * ex + ez * ez > q * q || b.anda && modo !== 'ver' || b.ve && modo !== 'tinta') continue;
      const dx = ax - b.x, dz = az - b.z, o0 = dx * b.co - dz * b.si, o2 = dx * b.si + dz * b.co, v0 = vx * b.co - vz * b.si, v2 = vx * b.si + vz * b.co, v1 = by - ay; let t0 = 0, t1 = menor;
      const e = (o, v, a, c) => { if (Math.abs(v) < 1e-9) return o >= a && o <= c; let p = (a - o) / v, k = (c - o) / v; if (p > k) { const w = p; p = k; k = w; } if (p > t0) t0 = p; if (k < t1) t1 = k; return t0 <= t1; };
      if (e(o0, v0, -b.hw, b.hw) && e(ay, v1, b.y0, b.h + (modo === 'cam' ? .3 : 0)) && e(o2, v2, -b.hd, b.hd) && t0 < menor) menor = t0; }
    if (by < 0 && ay > 0) menor = Math.min(menor, ay / (ay - by)); return menor;
  }
  malhaCaminho() { this.nx = Math.round(this.W / CEL); this.nz = Math.round(this.D / CEL); this.livre = new Uint8Array(this.nx * this.nz); for (let c = 0; c < this.livre.length; c++) { const p = this.centro(c), q = { ...p, y: 0 }; this.empurra(q, RAIO + .04); this.livre[c] = Math.hypot(p.x - q.x, p.z - q.z) < .08 ? 1 : 0; } this.geral = this.campo(this.perto(...this.mapa.bases[0])); }
  centro(c) { return { x: (c % this.nx + .5) * CEL - this.W / 2, z: ((c / this.nx | 0) + .5) * CEL - this.D / 2 }; }
  perto(x, z, campo) { const i0 = Math.floor((x + this.W / 2) / CEL), j0 = Math.floor((z + this.D / 2) / CEL); let m = -1, md = 1e9; for (let r = 0; r < 8; r++) { for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= this.nx || j >= this.nz) continue; const c = j * this.nx + i; if (!this.livre[c] || (campo && !isFinite(campo[c]))) continue; const p = this.centro(c), d = Math.hypot(p.x - x, p.z - z); if (d < md) { md = d; m = c; } } if (m >= 0 && r > 0) return m; } return m; }
  campo(ini) { const f = new Float32Array(this.nx * this.nz).fill(Infinity), baldes = [[ini]], { nx, nz, livre } = this; f[ini] = 0;
    for (let b = 0; b < baldes.length; b++) for (let q = 0; q < (baldes[b]?.length || 0); q++) { const c = baldes[b][q], d = f[c]; if (Math.floor(d / CEL) < b) continue; const i = c % nx, j = c / nx | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, e = j + dj; if (!(di || dj) || a < 0 || e < 0 || a >= nx || e >= nz) continue; const n = e * nx + a; if (!livre[n] || (di && dj && (!livre[j * nx + a] || !livre[e * nx + i]))) continue; const nd = d + (di && dj ? .7071 : .5); if (nd < f[n] - 1e-4) { f[n] = nd; (baldes[Math.floor(nd / CEL)] ||= []).push(n); } } }
    return f; }
  reta(a, b) { const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / .2); for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, z = a.z + (b.z - a.z) * i / n; if (!this.livre[Math.floor((z + this.D / 2) / CEL) * this.nx + Math.floor((x + this.W / 2) / CEL)]) return false; } return true; }
  caminho(de, x, z) { const campo = this.campo(this.perto(x, z, this.geral)); let c = this.perto(de.x, de.z, campo); if (c < 0) return []; const l = [this.centro(c)]; while (campo[c] > 0 && l.length < 900) { let m = c; const i = c % this.nx, j = c / this.nx | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, e = j + dj; if (a < 0 || e < 0 || a >= this.nx || e >= this.nz) continue; const n = e * this.nx + a; if (di && dj && (!this.livre[j * this.nx + a] || !this.livre[e * this.nx + i])) continue; if (campo[n] < campo[m]) m = n; } if (m === c) break; c = m; l.push(this.centro(c)); }
    const s = [l[0]]; let k = 0; while (k < l.length - 1) { let n = Math.min(l.length - 1, k + 40); while (n > k + 1 && !this.reta(l[k], l[n])) n--; s.push(l[n]); k = n; } return s; }
  fim() { this.grupo.traverse(o => { o.geometry?.dispose(); if (this.viva && o.material) { o.material.map?.dispose(); o.material.emissiveMap?.dispose(); if (o.material.userData.meu) o.material.dispose(); } if (o.isInstancedMesh) o.dispose(); }); this.grupo.removeFromParent(); }
}
const bl = (x, z, w, d, rot, h, anda, ve, o = {}) => ({ topo: o.topo ?? h, y0: o.y0 || 0, agua: o.agua || 0, x, z, hw: w / 2, hd: d / 2, co: Math.cos(rot), si: Math.sin(rot), h, anda, ve, R: Math.hypot(w, d) / 2 });
