/* BONECO: a turma do Esconde-Esconde, refeita com rosto, tecido, cabelo e chinelo de verdade.
   A frente dela aponta para +z. Cada osso é uma malha só, para o celular aguentar dez de uma vez. */
import * as THREE from 'three';
import { mao, agarra } from './maos.js';
import { Molde } from './pecas.js';
import { camisa } from './texturas.js';
import { camisaBeisebol, pernaBeisebol, bone, capacete, luva } from './estadio.js';
export const TURMA = [[
  { nome: 'Caju', pele: '#b97a50', cabelo: '#2a1a14', estilo: 'curto', num: 7 }, { nome: 'Bia', menina: true, pele: '#8a5a3c', cabelo: '#2a1a14', estilo: 'coques', num: 10 }, { nome: 'Juca', pele: '#e8b48c', cabelo: '#c9702e', estilo: 'bone', num: 11, sardas: true }, { nome: 'Nina', menina: true, pele: '#c98a5e', cabelo: '#3a2218', estilo: 'tranca', num: 9 }, { nome: 'Tonho', pele: '#5f3b28', cabelo: '#18100c', estilo: 'black', num: 4 }
], [
  { nome: 'Trovão', pele: '#5f3b28', cabelo: '#18100c', estilo: 'bone', num: 99 }, { nome: 'Dudu', pele: '#f0c8a4', cabelo: '#5a3a22', estilo: 'cuia', num: 3 }, { nome: 'Mola', menina: true, pele: '#8a5a3c', cabelo: '#2a1a14', estilo: 'coques', num: 21 }, { nome: 'Bico', pele: '#f0c8a4', cabelo: '#c9702e', estilo: 'curto', num: 13, sardas: true }, { nome: 'Régua', menina: true, pele: '#c98a5e', cabelo: '#3a2218', estilo: 'tranca', num: 5 }
], [
  { nome: 'Zefa', menina: true, pele: '#a86f47', cabelo: '#ff5d3a', estilo: 'moicano', num: 22 }, { nome: 'Lua', preco: 300, menina: true, pele: '#e8b48c', cabelo: '#8a4bff', estilo: 'longo', num: 77, txt: 'Cabelo de galáxia, mira de coruja.' }, { nome: 'Pipoca', preco: 300, pele: '#6b4330', cabelo: '#ffe14d', estilo: 'moicano', num: 8, txt: 'Não para quieto nem parado.' }, { nome: 'Zé Lata', preco: 600, pele: '#e8b48c', cabelo: '#5a3a22', estilo: 'lata', num: 1, txt: 'Fez a própria armadura de papelão.' }, { nome: 'Mel', preco: 220, menina: true, pele: '#5f3b28', cabelo: '#ffb52e', estilo: 'coques', num: 15, txt: 'Doce até a bola chegar perto da garrafa dela.' }, { nome: 'Raio', preco: 260, pele: '#c98a5e', cabelo: '#29d3ff', estilo: 'moicano', num: 88, txt: 'Diz que corre mais que a moto do pão.' }, { nome: 'Caipora', preco: 480, menina: true, pele: '#8a5a3c', cabelo: '#ff3b14', estilo: 'black', num: 33, txt: 'Saiu da mata só para jogar taco.' }, { nome: 'Robô 27', preco: 700, pele: '#aeb8c6', cabelo: '#6d7a8c', estilo: 'robo', num: 27, txt: 'Montado com peças da oficina da rua.' }
]];
export const CORES = [{ cor: '#1f5fd0', escura: '#182a57', clara: '#ffd23f', short: '#f4efe2', chinelo: '#ffd23f' }, { cor: '#dd3429', escura: '#7c1714', clara: '#fff1da', short: '#2c2a3d', chinelo: '#3fae6a' }];
const TORSO = new THREE.LatheGeometry([[.17, -.05], [.196, -.055], [.198, -.02], [.19, .04], [.19, .16], [.2, .27], [.19, .35], [.14, .42], [.085, .45], [.075, .47]].map(p => new THREE.Vector2(...p)), 32).scale(1, 1, .8);
const pivo = (pai, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); pai.add(g); return g; }, esc = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const PI2 = Math.PI * 2, SORRI = new THREE.TorusGeometry(.066, .011, 8, 16, 2.3).rotateZ(Math.PI + .42);

const EIXO = new THREE.Vector3(), PT = new THREE.Vector3();
export class Boneco {
  constructor(d, time, mat, roupa) {
    /* uniforme de beisebol: o cabelo se ajeita para caber no boné */ const U = time.uniforme; if (U) d = { ...d, estilo: { moicano: 'raso', bone: 'raso', lata: 'raso', curto: 'raso', cuia: 'raso' }[d.estilo] || d.estilo };
    this.d = d; const c = time, g = this.g = new THREE.Group(), q = this.q = pivo(g, 0, .56, 0), por = (o, f) => { const m = new Molde(); f(m); o.add(m.malha(mat)); };
    const tr = new THREE.Mesh(TORSO, new THREE.MeshStandardMaterial({ map: U ? camisaBeisebol(U.eq, d.num, U.nome) : camisa(c, d.num, roupa), roughness: .92, envMapIntensity: .5 })); tr.castShadow = tr.receiveShadow = true; q.add(tr);
    por(q, m => { m.tp('pano'); m.bola(c.short, 0, -.03, 0, .19, .13, .165, 2); m.tp('pele'); m.cil(d.pele, 0, .47, 0, .075, .14, .07); m.tp('pano').add(new THREE.TorusGeometry(.083, .017, 8, 22), c.escura, 0, .452, 0, Math.PI / 2, 0, 0, 1, .92, 1, 0); });
    const cab = this.cab = pivo(q, 0, .5, 0); por(cab, m => this.rosto(m, d, c));
    this.br = [-1, 1].map(s => { const p = pivo(q, s * .195, .375, 0); por(p, m => { m.tp('pano'); m.bola(c.cor, s * .012, -.005, 0, .078, .078, .08, 2); m.cil(c.cor, s * .022, -.075, 0, .078, .13, .07, 0, s * .1); m.cil(c.clara, s * .028, -.132, 0, .08, .024, .08, 0, s * .1); m.tp('pele'); m.cil(d.pele, s * .032, -.2, 0, .043, .17, .05, 0, s * .06); m.bola(d.pele, s * .037, -.285, 0, .044, .044, .044, 2); });
      const j = pivo(p, s * .037, -.285, 0); por(j, m => { m.tp('pele'); m.cil(d.pele, 0, -.075, 0, .035, .15, .043); if (d.num % 2) { m.tp('pano').cil(c.clara, 0, -.135, 0, .042, .022, .042); } }); const h = p.mao = mao(s, d.pele, mat, 1.22); h.position.set(0, -.145, 0); j.add(h); p.j = j; return p; });
    this.matMao = mat;
    this.pe = [-1, 1].map(s => { const p = pivo(q, s * .095, -.02, 0); por(p, m => { if (U) return pernaBeisebol(m, s, 'coxa'); m.tp('pano'); m.cil(c.short, 0, -.085, 0, .1, .17, .088); m.cil(c.escura, 0, -.163, 0, .102, .02, .102); m.caixa(c.escura, s * .092, -.08, 0, .012, .15, .05); m.tp('pele'); m.cil(d.pele, 0, -.2, 0, .055, .1, .062); m.bola(d.pele, 0, -.245, .008, .057, .057, .057, 2); });
      const j = pivo(p, 0, -.245, 0); por(j, m => { if (U) return pernaBeisebol(m, s, 'perna'); m.tp('pele'); m.cil(d.pele, 0, -.12, -.004, .038, .24, .054); m.bola(d.pele, 0, -.1, -.022, .043, .085, .04, 2); m.bola(d.pele, 0, -.245, -.012, .042, .04, .048, 2); m.bola(d.pele, 0, -.262, .055, .047, .032, .085, 2); for (let i = 0; i < 5; i++) m.bola(d.pele, s * (-.032 + i * .016), -.272, .13 - i * .008, .012 - i * .001, .012, .017); m.tp('liso'); m.bola(c.chinelo, 0, -.29, .035, .062, .016, .125, 2); m.bola('#f4efe2', 0, -.301, .035, .064, .012, .128, 2); m.tubo(c.chinelo, [[-.05, -.28, .01], [-.022, -.234, .062], [0, -.262, .108]], .0085); m.tubo(c.chinelo, [[.05, -.28, .01], [.022, -.234, .062], [0, -.262, .108]], .0085); }); p.j = j; return p; });
    if (U) { const novo = (pai, f) => { const o = new THREE.Group(), m = new Molde(); f(m); const q = m.malha(mat); if (d.estilo === 'black') { q.scale.set(1.17, 1.12, 1.2); q.position.set(0, .06, -.02); } else if (d.estilo === 'longo' || d.estilo === 'coques') q.scale.set(1.04, 1.04, 1.04); o.add(q); pai.add(o); return o; }; this.bone = novo(cab, m => bone(m, U.eq)); this.capacete = novo(cab, m => capacete(m, U.eq)); this.luvaBeisebol = new THREE.Group(); por(this.luvaBeisebol, luva); this.br[1].j.add(this.luvaBeisebol); this.vezDoTaco(false); }
    this.t = Math.random() * 9; this.pose = 'pe'; this.v = 0; this.golpe = 0; this.tacada = 0; this.mira = 0; this.baixo = false;
  }
  /* no uniforme: capacete para quem está com o taco, boné e luva para quem arremessa */
  vezDoTaco(taco) { if (!this.bone) return; this.bone.visible = !taco; this.capacete.visible = taco; this.luvaBeisebol.visible = !taco; this.br[1].mao.visible = taco; }
  /* luvas: troca as duas mãos por outras, maiores e da cor do time */
  luvas(cor) { this.br.forEach((p, i) => { p.j.remove(p.mao); const h = p.mao = mao(i ? 1 : -1, cor, this.matMao, 1.5); h.position.set(0, -.14, 0); p.j.add(h); }); }
  /* depois de posar: as mãos fecham no cabo do taco (uma ou duas) */
  seguraTaco(arma, duas) { arma.updateMatrix(); const e = EIXO.set(0, 0, 1).applyQuaternion(arma.quaternion), p = PT.set(0, 0, duas ? .056 : .01).applyMatrix4(arma.matrix); agarra(this.br[0], -1, p, e); if (duas) { PT.set(0, 0, -.052).applyMatrix4(arma.matrix); agarra(this.br[1], 1, PT, e); } }
  rosto(m, d, c) {
    const e = esc(d.pele, .8), b = d.cabelo, so = new THREE.Color(d.pele).lerp(new THREE.Color('#d8463c'), .3).getHexString();
    m.tp('pele'); m.bola(d.pele, 0, .22, 0, .25, .25, .235, 2); m.bola(d.pele, 0, .11, .035, .185, .13, .18, 2); for (const s of [-1, 1]) { m.bola(d.pele, s * .25, .2, -.01, .045, .068, .05, 2); m.bola(e, s * .272, .2, .008, .02, .042, .03); m.bola('#' + so, s * .15, .148, .158, .042, .03, .022); }
    m.bola(d.pele, 0, .172, .243, .034, .029, .034, 2); for (const s of [-1, 1]) m.bola(e, s * .013, .156, .262, .008, .006, .008);
    m.tp('vidro'); m.t = 5; for (const s of [-1, 1]) { const x = s * .092; m.bola('#ffffff', x, .238, .196, .057, .067, .042, 2); m.bola(d.num % 3 ? '#4a2a18' : '#3b6a3a', x * .97, .234, .227, .031, .037, .016, 2); m.bola('#0f0a0a', x * .97, .234, .238, .017, .021, .009); m.bola('#ffffff', x * .97 + .012, .249, .2455, .008, .009, .005); }
    m.tp('pele'); for (const s of [-1, 1]) m.bola(d.pele, s * .092, .272, .19, .061, .04, .045, 2);
    m.tp('cabelo'); for (const s of [-1, 1]) m.add(new THREE.CapsuleGeometry(.0105, .062, 4, 8), b, s * .095, .325, .212, 0, s * .32, Math.PI / 2 + s * .14); if (d.estilo === 'coques' || d.estilo === 'tranca') for (const s of [-1, 1]) for (let i = 0; i < 3; i++) m.add(new THREE.CapsuleGeometry(.004, .022, 2, 6), '#1d1412', s * (.122 + i * .012), .272 - i * .012, .224 - i * .008, .5, 0, -s * (.4 + i * .25));
    m.tp('liso'); if (d.num % 2) { m.add(new THREE.CircleGeometry(.058, 22, Math.PI, Math.PI), '#6b1f1f', 0, .125, .213, .28); m.add(new THREE.CircleGeometry(.047, 12, PI2 / 2 + .35, PI2 / 2 - .7), '#fffdf6', 0, .127, .2165, .28, 0, 0, 1, .55, 1, 0); m.bola('#e0736a', 0, .085, .206, .028, .014, .01); } else m.add(SORRI, '#7c2f2a', 0, .138, .206, .26);
    if (d.sardas) for (let i = 0; i < 12; i++) m.bola('#b06a3c', (i % 2 ? 1 : -1) * (.055 + (i * 37 % 10) * .009), .16 + (i * 53 % 7) * .006, .225 - (i * 37 % 10) * .0062, .0055);
    /* cabelo em mechas */
    m.tp('cabelo'); const touca = (k = 1) => { m.bola(b, 0, .282, -.045, .262 * k, .222 * k, .238 * k, 2); }, mechas = (n, r, y0, y1, frente) => { for (let i = 0; i < n; i++) { const a = i * 2.399, h = y0 + (y1 - y0) * ((i * .618) % 1), z = Math.cos(a), x = Math.sin(a); if (z > .35 && h < frente) continue; const k = Math.sqrt(Math.max(.05, 1 - ((h - .26) / .24) ** 2)); m.add(new THREE.CapsuleGeometry(r, r * 2.4, 4, 8), b, x * .252 * k, h, z * .235 * k - .035, z * .6 + .25, 0, -x * .6); } };
    if (d.estilo === 'coques') { touca(); mechas(34, .03, .16, .47, .34); for (const s of [-1, 1]) { m.bola(b, s * .2, .47, -.05, .115, .115, .115, 2); for (let i = 0; i < 14; i++) m.bola(b, s * .2 + Math.cos(i * 2.4) * .09, .47 + Math.sin(i * 1.7) * .085, -.05 + Math.sin(i * 2.4) * .09, .036); m.tp('pano').add(new THREE.TorusGeometry(.06, .024, 8, 18), c.clara, s * .165, .405, -.05, Math.PI / 2, s * .5); m.tp('cabelo'); } }
    else if (d.estilo === 'bone') { mechas(26, .034, .1, .3, .5); touca(.97); m.tp('pano'); m.bola(c.cor, 0, .335, -.025, .268, .195, .255, 2); m.add(new THREE.CylinderGeometry(.2, .2, .018, 28, 1, false, -1.25, 2.5), c.escura, 0, .335, .12, .16, 0, 0, .98, 1, 1); m.bola(c.clara, 0, .528, -.025, .022, .014, .022); for (let i = 0; i < 6; i++) m.add(new THREE.TorusGeometry(.262, .0045, 4, 20, Math.PI / 2), c.escura, 0, .335, -.025, 0, i * 1.047, 0, 1, .75, .97); m.caixa(c.clara, 0, .41, .216, .1, .075, .02, 0, -.32); }
    else if (d.estilo === 'raso') { mechas(26, .034, .1, .3, .5); touca(.97); }
    else if (d.estilo === 'tranca') { touca(); mechas(30, .03, .14, .47, .37); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) for (const q of [-1, 1]) m.bola(b, s * (.25 + i * .012) + q * .022, .13 - i * .075, -.06 + (i % 2) * .012 * q, .045, .05, .045, 2); m.tp('pano'); m.bola(c.clara, s * .3, -.235, -.06, .04, .028, .04); m.tp('cabelo').bola(b, s * .305, -.29, -.06, .03, .055, .03); } if (!c.uniforme) m.tp('pano').add(new THREE.TorusGeometry(.256, .018, 8, 34, Math.PI), c.clara, 0, .27, -.02, -.12, 0, 0); }
    else if (d.estilo === 'black') { m.bola(b, 0, .35, -.075, .315, .285, .28, 2); for (let i = 0; i < 130; i++) { const y = 1 - (i + .5) / 130 * 1.75, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.399, x = Math.cos(a) * r, z = Math.sin(a) * r; if (z > .55 && y < .3) continue; m.bola(b, x * .315, .35 + y * .285, -.075 + z * .28, .045 + (i * 37 % 7) * .003); } }
    else if (d.estilo === 'moicano') { m.bola(b, 0, .285, -.045, .256, .212, .234, 2); m.bola(b, 0, .27, -.05, .26, .19, .236, 2); for (let i = 0; i < 9; i++) { const a = -.75 + i * .3; for (const s of [-1, 0, 1]) m.add(new THREE.ConeGeometry(.05, .2 + Math.sin(i * .42) * .07, 7), b, s * .035, .29 + Math.cos(a) * .27, -.04 - Math.sin(a) * .27, -a, 0, -s * .16); } }
    else if (d.estilo === 'longo') { touca(1.03); mechas(30, .03, .2, .48, .38); for (let i = 0; i < 26; i++) { const a = 1.15 + i / 25 * 3.98; m.add(new THREE.CapsuleGeometry(.036, .34, 4, 8), i % 5 === 2 ? '#ff7ad9' : b, Math.sin(a) * .245, .06 - (i % 2) * .03, Math.cos(a) * .225 - .03, .06, a, 0); } for (let i = 0; i < 7; i++) m.add(new THREE.CapsuleGeometry(.026, .08, 4, 8), i % 3 ? b : '#ff7ad9', -.12 + i * .04, .4, .17, .55, 0, .35 - i * .1); m.tp('lata').add(new THREE.TorusGeometry(.04, .014, 8, 20, 4.4), '#fff2a8', .19, .39, .13, 0, .9, .8); }
    else if (d.estilo === 'lata') { touca(); mechas(20, .03, .1, .3, .5); m.tp('pano'); const p = '#c99a62'; m.caixa(p, 0, .5, -.03, .56, .1, .52); m.caixa(p, 0, .3, -.28, .56, .46, .03); for (const s of [-1, 1]) { m.caixa(p, s * .275, .27, -.03, .03, .48, .52); m.tp('lata').cil('#aab3bf', s * .31, .3, -.02, .07, .05, .055, 0, Math.PI / 2, 20); m.tp('pano'); } m.caixa(p, 0, .41, .225, .56, .12, .03); m.caixa('#8f6a3f', 0, .555, -.03, .57, .012, .53); m.tp('lata'); m.cil('#aab3bf', 0, .66, -.03, .014, .2, .014); m.bola('#ff4d5e', 0, .77, -.03, .04, .04, .04, 2); for (let i = 0; i < 3; i++) m.bola(['#3ddc6b', '#ffd23f', '#ff4d5e'][i], -.1 + i * .1, .41, .243, .024); }
    else if (d.estilo === 'robo') { m.tp('lata'); m.bola('#8c9aad', 0, .285, -.045, .262, .222, .24, 2); m.add(new THREE.TorusGeometry(.262, .016, 8, 40), '#5d6878', 0, .3, -.035, PI2 / 4, 0, 0, 1, .92, 1); for (let i = 0; i < 8; i++) m.bola('#dfe6ee', Math.sin(i * .785) * .268, .3, -.035 + Math.cos(i * .785) * .247, .016); for (const s of [-1, 1]) { m.cil('#ffc52e', s * .275, .2, -.01, .06, .05, .05, 0, PI2 / 4, 22); m.cil('#5d6878', s * .305, .2, -.01, .03, .03, .03, 0, PI2 / 4, 16); } m.cil('#5d6878', 0, .56, -.04, .012, .16, .012); m.bola('#ff4d5e', 0, .655, -.04, .038, .038, .038, 2); }
    else if (d.estilo === 'cuia') { touca(1.03); for (let i = 0; i < 30; i++) { const a = -2.6 + i / 29 * 5.2, fr = Math.abs(a) < 1.05; m.add(new THREE.CapsuleGeometry(.03, .1, 4, 8), b, Math.sin(a) * .255, fr ? .345 : .22, Math.cos(a) * .238 - .015, fr ? .22 : 0, a, 0); } }
    else { touca(); mechas(44, .03, .2, .48, .36); for (let i = 0; i < 9; i++) m.add(new THREE.CapsuleGeometry(.026, .07, 4, 8), b, -.13 + i * .033, .425 - Math.abs(i - 4) * .008, .125, 1, 0, .5 - i * .1); }
  }
  /* pose: pe, festa, triste, segura, mira, arrasta, susto */
  anda(dt) {
    this.t += dt * (this.v > .2 ? 4 + this.v * 1.75 : 2); const s = Math.sin(this.t), f = Math.min(1, this.v / 4.5), [b0, b1] = this.br, [p0, p1] = this.pe;
    let y = .585, incl = 0, B = [0, 0], Bz = [.12, .12], A = [-.25, -.25], P = [0, 0], J = [0, 0], cab = 0, gx = 0;
    if (this.v > .2) { P = [s * (.5 + f * .55), -s * (.5 + f * .55)]; J = [Math.max(0, -Math.cos(this.t)) * (.5 + f), Math.max(0, Math.cos(this.t)) * (.5 + f)]; B = [-s * (.5 + f * .7), s * (.5 + f * .7)]; A = [-.5 - f * .8, -.5 - f * .8]; incl = .05 + f * .17; y = .585 + Math.abs(Math.cos(this.t)) * .05 * f; gx = s * .12 * f; }
    else { y += s * .006; B = [s * .04, -s * .04]; cab = s * .025; }
    const po = this.pose; if (po === 'festa') { y = .585 + Math.abs(s) * .17; B = [-2.8, -2.8]; Bz = [.4 + s * .2, .4 - s * .2]; A = [-.2, -.2]; }
    else if (po === 'triste') { incl = .14; cab = .38; B = [-.15, -.15]; Bz = [.05, .05]; }
    else if (po === 'segura') { B = [-1.15, -1.15]; Bz = [-.22, -.22]; A = [-.55, -.55]; }
    else if (po === 'mira') { B = [-2.35, -.95]; Bz = [.25, -.1]; A = [-1.25, -.3]; P = [.3, -.28]; J = [.25, .1]; incl = -.08; gx = -.28; }
    else if (po === 'arrasta') { const m = this.v > .15 ? s * .35 : 0; y = .4; incl = .95; cab = -.45; B = [-1.25, -1.25]; Bz = [-.16, -.16]; A = [-.1, -.1]; P = [-1.5 + m, -1.5 - m]; J = [1.35 - m * .6, 1.35 + m * .6]; }
    else if (po === 'susto') { y = .56; B = [-2.3, -2.3]; Bz = [.55, .55]; A = [-.5, -.5]; P = [-.25, .2]; J = [.4, .3]; cab = -.1; }
    else if (po === 'arma') { B = [-1.22, -1.3]; Bz = [-.42, -.2]; A = [-.5, -.25]; incl *= .5; gx = -.12; cab = this.mira * .5; }
    else if (po === 'taco') { B = [-.72, -.8]; Bz = [-.36, -.3]; A = [-.3, -.35]; incl = .3; cab = -.3; gx = .35; P = [-.28, -.22]; J = [.42, .4]; y = .555 + s * .008; }
    else if (po === 'cruza') { B = [-1.95, -2.05]; Bz = [-.3, -.25]; A = [-.3, -.3]; incl = -.04; }
    else if (po === 'ombro') { B[0] = -.55; A[0] = -2.1; Bz[0] = .05; }
    else if (po === 'bola') { B[0] = -.75; A[0] = -1; Bz[0] = 0; }
    else if (po === 'cata') { y = .36; incl = .95; cab = -.2; P = [-1.35, -1.05]; J = [1.5, 1.35]; B = [-1.25, -.4]; Bz = [-.12, .3]; A = [-.1, -.4]; }
    else if (po === 'agacha') { y = .4; incl = .6; P = [-1.2, -.9]; J = [1.3, 1.1]; B = [-1.1, -1.1]; Bz = [-.2, -.2]; }
    else if (po === 'rodo') { B = [-.95, -1.1]; Bz = [-.3, -.3]; A = [-.4, -.2]; incl = .16 + f * .16; gx = 0; }
    else if (po === 'estica') { B = [-1.5, -1.45]; Bz = [-.05, -.1]; A = [-.05, -1.5]; gx = .5; incl *= .4; }
    else if (po === 'balde') { B = [-.8, -.8]; Bz = [-.12, -.12]; A = [-.7, -.7]; }
    else if (po === 'peixinho') { const m = this.v > .3 ? s * .16 : s * .04; y = .19; incl = 1.44; cab = -.75; B = [-2.75 + m, -2.75 - m]; Bz = [.12, .12]; A = [-.1, -.1]; P = [.05 + m, .05 - m]; J = [.22 - m, .22 + m]; gx = m; }
    else if (po === 'ar') { B = [-1.22, -1.3]; Bz = [-.42, -.2]; A = [-.5, -.25]; P = [-.7, .35]; J = [1, .7]; }
    else if (po === 'plana') { y = .62; incl = .95; cab = -.55; B = [-1.75, -1.8]; Bz = [-.3, -.12]; A = [-.35, -.2]; P = [.25 + s * .05, .1 - s * .05]; J = [.3, .45]; gx = 0; }
    if (this.baixo) { const m = this.v > .3 ? s * .3 : 0; y = .37; incl += .2; P = [-1.35 + m, -1.35 - m]; J = [1.35 - m * .5, 1.35 + m * .5]; }
    for (const p of this.br) { p.rotation.y = p.j.rotation.y = p.j.rotation.z = 0; p.mao.rotation.set(0, 0, 0); p.mao.forma(po === 'bola' || po === 'mira' && p === b0 ? 'concha' : 'aberta'); }
    const k = Math.min(1, dt * 16), L = (o, p, v) => { o[p] += (v - o[p]) * k; };
    L(this.q.position, 'y', y); L(this.q.rotation, 'x', incl); L(this.q.rotation, 'y', gx); L(this.cab.rotation, 'x', cab - incl * .6); L(this.cab.rotation, 'y', -gx * .8); L(b0.rotation, 'x', B[0]); L(b1.rotation, 'x', B[1]); L(b0.rotation, 'z', -Bz[0]); L(b1.rotation, 'z', Bz[1]); L(b0.j.rotation, 'x', A[0]); L(b1.j.rotation, 'x', A[1]);
    if (this.golpe > 0) { const g = 1 - this.golpe / .32; b0.rotation.x = -3 + g * 2.5; b0.j.rotation.x = -.9 * (1 - g); b1.rotation.x = -1.2 + g * 1.4; this.q.rotation.y = -.55 + g * 1.1; }
    /* tacada: o corpo inteiro gira, de trás para a frente */
    if (this.tacada > 0) { const g = 1 - this.tacada / .34, h = g * g * (3 - 2 * g); this.q.rotation.y = -1.2 + h * 2.5; b0.rotation.x = b1.rotation.x = -.95; b0.rotation.z = .4; b1.rotation.z = -.4; b0.j.rotation.x = b1.j.rotation.x = -.12; }
    L(p0.rotation, 'x', P[0]); L(p1.rotation, 'x', P[1]); L(p0.j.rotation, 'x', J[0]); L(p1.j.rotation, 'x', J[1]);
  }
}
