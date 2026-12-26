/* MÃOS: palma, quatro dedos com três ossos, polegar e unhas. Cada mão tem três formas prontas (aberta, fechada no cabo e em concha na bola).
   Também dobra o braço para a mão chegar exatamente onde o taco ou a bola está. */
import * as THREE from 'three';
import { Molde } from './pecas.js';
const V3 = THREE.Vector3, UP = new V3(0, 1, 0), clara = c => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffe3d6'), .45).getHexString();
/* um osso: cápsula de A até B */
function osso(m, cor, a, b, r) { const d = new V3().subVectors(b, a), g = new THREE.CapsuleGeometry(r, d.length(), 4, 9); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())); m.add(g, cor, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); }
/* dobras de cada dedo, em radianos, e o caminho do polegar. A palma olha para dentro (-s em x) e o buraco do punho corre em z */
const FORMAS = {
  aberta: { d: [.16, .3, .28], abre: 1.12, pol: [[0, -.03, .046], [-.012, -.052, .064], [-.02, -.074, .07]] },
  punho: { d: [1.02, 1.5, 1.2], abre: 1, pol: [[-.008, -.028, .046], [-.036, -.034, .056], [-.062, -.05, .044]] },
  concha: { d: [.34, .42, .34], abre: 1.7, pol: [[-.008, -.02, .046], [-.034, -.024, .072], [-.064, -.03, .084]] }
};
/* onde fica o centro do cabo e o centro da bola, a partir do pulso */
export const CABO = s => new V3(-s * .036, -.07, 0), COPA = s => new V3(-s * .128, -.072, .006);
export function mao(s, cor, mat, k = 1) {
  const g = new THREE.Group(); g.formas = {}; const unha = clara(cor);
  for (const nome in FORMAS) { const F = FORMAS[nome], m = new Molde(); m.tp('pele');
    m.bola(cor, 0, -.006, 0, .027, .03, .032, 2); m.bola(cor, 0, -.04, 0, .021, .04, .041, 2); m.bola(cor, -s * .012, -.034, .024, .017, .028, .017, 2); m.bola(cor, -s * .01, -.05, -.022, .014, .028, .014, 2);
    for (let i = 0; i < 4; i++) { const z = (-.03 + i * .0205), tam = [.86, .98, 1.06, .98][i], r = [.0098, .0108, .0112, .0112][i]; let a = 0, p = new V3(0, -.07 - (i % 3 ? .004 : 0), z); m.bola(cor, s * .006, p.y + .003, z, r * 1.12, r * 1.15, r * 1.1); const leque = (F.abre - 1) * (i - 1.5) * .3;
      F.d.forEach((q, j) => { a += q; const l = [.034, .026, .019][j] * tam, n = new V3(p.x - s * Math.sin(a) * l, p.y - Math.cos(a) * l, p.z + leque * l); osso(m, cor, p, n, r * [1, .95, .88][j]); if (j === 2) m.bola(unha, n.x + s * Math.cos(a) * r * .75, n.y - Math.sin(a) * r * .75, n.z, r * .52 + Math.abs(Math.sin(a)) * .003, r * .62, r * .62); p = n; }); }
    const pt = F.pol.map(([x, y, z]) => new V3(s * x, y, z)); osso(m, cor, new V3(-s * .004, -.014, .03), pt[0], .0138); osso(m, cor, pt[0], pt[1], .0125); osso(m, cor, pt[1], pt[2], .0112); m.bola(unha, pt[2].x + s * .002, pt[2].y, pt[2].z + .009, .007, .0085, .0045);
    const o = m.malha(mat); o.visible = nome === 'aberta'; g.formas[nome] = o; g.add(o); }
  g.scale.setScalar(k); g.forma = f => { for (const n in g.formas) g.formas[n].visible = n === f; }; return g;
}
/* ---- braço que alcança um ponto (no espaço do tronco) ---- */
const L1 = Math.hypot(.037, .285), L2 = .145, d = new V3(), polo = new V3(), cot = new V3(), ante = new V3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), M = new THREE.Matrix4(), X = new V3(), Y = new V3(), Z = new V3(), alvo = new V3(), off = new V3();
function dobra(p, s, t) { d.subVectors(t, p.position); const l = Math.min(L1 + L2 - .003, Math.max(L1 - L2 + .02, d.length())); d.normalize(); const c = (L1 * L1 + l * l - L2 * L2) / (2 * L1 * l), sn = Math.sqrt(Math.max(0, 1 - c * c)); polo.set(s * .75, -.8, -.45).addScaledVector(d, -polo.dot(d)).normalize(); cot.copy(d).multiplyScalar(c).addScaledVector(polo, sn).normalize(); q1.setFromUnitVectors(X.set(s * .037, -.285, 0).normalize(), cot); p.quaternion.copy(q1); ante.copy(d).multiplyScalar(l).addScaledVector(cot, -L1).normalize(); X.copy(ante).applyQuaternion(q3.copy(q1).invert()); p.j.quaternion.setFromUnitVectors(Y.set(0, -1, 0), X); }
/* leva a mão até o ponto do cabo, com o punho fechado na direção do eixo do taco */
export function agarra(p, s, ponto, eixo, forma = 'punho') { const h = p.mao, k = h.scale.x; alvo.copy(ponto); for (let i = 0; i < 2; i++) { dobra(p, s, alvo); Z.copy(eixo).normalize(); Y.copy(ante).negate().addScaledVector(Z, ante.dot(Z)); if (Y.lengthSq() < .001) Y.set(0, 1, 0).addScaledVector(Z, -Z.y); Y.normalize(); X.crossVectors(Y, Z); M.makeBasis(X, Y, Z); q2.setFromRotationMatrix(M); off.copy(CABO(s)).multiplyScalar(k).applyQuaternion(q2); alvo.copy(ponto).sub(off); } dobra(p, s, alvo); q1.copy(p.quaternion).multiply(p.j.quaternion).invert(); h.quaternion.copy(q1).multiply(q2); h.forma(forma); }
