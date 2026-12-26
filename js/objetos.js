/* OBJETOS DO TACO BETIS: taco, garrafa PET com areia, bola, riscos de giz, etiqueta e fotinhas */
import * as THREE from 'three';
import { Molde } from './pecas.js';
const PI = Math.PI, lathe = (p, n = 30) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n);
/* taco de madeira: o cabo fica na origem e a pá aponta para +z */
export function taco(cor, mat) {
  const g = new THREE.Group(), m = new Molde(); m.tp('madeira'); m.cil('#c98f55', 0, 0, .06, .03, .36, .03, PI / 2); m.caixa('#d9a566', 0, 0, .3, .07, .042, .16); m.caixa('#dfae70', 0, 0, .62, .115, .046, .54); m.caixa('#c98f55', 0, 0, .895, .117, .048, .02);
  m.tp('pano'); m.cil(cor, 0, 0, 0, .036, .2, .036, PI / 2); m.cil('#fffaf0', 0, 0, .105, .037, .02, .037, PI / 2); m.caixa(cor, 0, 0, .5, .12, .05, .05); g.add(m.malha(mat)); return g;
}
/* garrafa PET de 2 litros, cheia de areia até perto do ombro */
export function garrafa() {
  const g = new THREE.Group(), pet = new THREE.MeshPhysicalMaterial({ color: '#7fd6a0', transparent: true, opacity: .42, roughness: .06, envMapIntensity: 1.8, depthWrite: false }), fosco = c => new THREE.MeshStandardMaterial({ color: c, roughness: .5 }), corpo = new THREE.Mesh(lathe([[0, 0], [.11, 0], [.135, .03], [.135, .16], [.126, .19], [.135, .22], [.135, .4], [.12, .47], [.07, .55], [.045, .6], [.045, .64]]), pet), areia = new THREE.Mesh(lathe([[0, .012], [.105, .012], [.126, .035], [.126, .4], [.1, .42], [0, .435]]), new THREE.MeshStandardMaterial({ color: '#d8a964', roughness: 1 })), rotulo = new THREE.Mesh(new THREE.CylinderGeometry(.137, .137, .12, 30, 1, true), fosco('#e8352b')), faixa = new THREE.Mesh(new THREE.CylinderGeometry(.1385, .1385, .035, 30, 1, true), fosco('#fffaf0')), tampa = new THREE.Mesh(new THREE.CylinderGeometry(.052, .052, .055, 20), fosco('#1f5fd0'));
  rotulo.position.y = faixa.position.y = .31; tampa.position.y = .655; corpo.renderOrder = 2; for (const o of [areia, rotulo, tampa, corpo]) o.castShadow = true; g.add(areia, rotulo, faixa, tampa, corpo); return g;
}
/* bola de borracha, com costura para dar para ver o giro */
export function bola() { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.SphereGeometry(.11, 26, 18), new THREE.MeshStandardMaterial({ color: '#d9f227', roughness: .75, emissive: '#a8c400', emissiveIntensity: .35 })), b = new THREE.Mesh(new THREE.TorusGeometry(.109, .009, 6, 40), new THREE.MeshStandardMaterial({ color: '#fffaf0' })); a.castShadow = true; g.add(a, b); return g; }
/* giz no chão: um círculo em cada base e o X no meio */
export function giz(cx, cz, L, R, linha) {
  const t = 2048, h = 512, c = document.createElement('canvas'); c.width = t; c.height = h; const x = c.getContext('2d'), W = 2 * (L + Math.max(R, linha) + .3), k = t / W, H = h / k; x.lineCap = 'round'; const X = v => (v + W / 2) * k, Y = v => (v + H / 2) * k, risca = (f, w) => { for (let i = 0; i < 5; i++) { x.strokeStyle = `rgba(255,252,240,${.4 + Math.random() * .2})`; x.lineWidth = w * k * (.5 + Math.random() * .6); x.beginPath(); f(() => (Math.random() - .5) * .05); x.stroke(); } };
  for (const s of [-1, 1]) risca(j => { for (let a = 0; a <= 6.4; a += .2) { const r = R + j(); x[a ? 'lineTo' : 'moveTo'](X(s * L + Math.cos(a) * r), Y(Math.sin(a) * r)); } }, .09);
  for (const s of [-1, 1]) risca(j => { x.moveTo(X(-.6 + j()), Y(-.6 * s + j())); x.lineTo(X(.6 + j()), Y(.6 * s + j())); }, .13);
  /* linha do arremesso, dos dois lados */
  for (const s of [-1, 1]) risca(j => { for (let z = -2.35; z <= 2.36; z += .47) x[z === -2.35 ? 'moveTo' : 'lineTo'](X(s * (L + linha) + j() * .6), Y(z)); }, .2);
  const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; m.anisotropy = 8; const g = new THREE.Mesh(new THREE.PlaneGeometry(W, H).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ map: m, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); g.position.set(cx, .085, cz); g.receiveShadow = true; return g;
}
/* etiqueta */
export function etiqueta(t, cor) { const c = document.createElement('canvas'); c.width = 256; c.height = 80; const g = c.getContext('2d'); g.font = '900 62px "Londrina Solid",Impact,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#231632'; g.strokeText(t, 128, 42); g.fillStyle = cor; g.fillText(t, 128, 42); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: x, toneMapped: false })); s.scale.set(1.05, .33, 1); return s; }
/* foto do rosto de cada criança */
export function retratos(rend, env, gente) {
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(15.5, 1, .1, 10), T = 160, M = new Map(), tam = rend.getSize(new THREE.Vector2()), pr = rend.getPixelRatio(), luz = new THREE.DirectionalLight('#fff3dd', 2.6); s.environment = env; luz.position.set(-1.5, 2, 3); s.add(luz, new THREE.HemisphereLight('#fff', '#b08f78', 1.5)); rend.setPixelRatio(1); rend.setSize(T, T, false); rend.setScissorTest(false); rend.setViewport(0, 0, T, T);
  const novo = () => { const c = document.createElement('canvas'); c.width = c.height = T; return [c, c.getContext('2d')]; };
  for (const e of gente) { const g = e.b.g, pai = g.parent, p = g.position.clone(), r = g.rotation.y; g.position.set(0, 0, 0); g.rotation.y = 0; e.b.arma.visible = false; e.b.pose = 'pe'; e.b.v = 0; e.b.anda(1); s.add(g); g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(e.b.cab), y = (b.min.y + b.max.y) / 2; cam.position.set(.25, y + .05, 2.05); cam.lookAt(0, y - .02, 0); s.background = new THREE.Color(e.eq === 1 ? '#ffe3bd' : '#e3dcff'); rend.render(s, cam); const [v, x] = novo(); x.drawImage(rend.domElement, 0, 0, T, T); pai.add(g); g.position.copy(p); g.rotation.y = r; e.b.arma.visible = true;
    M.set(e, v.toDataURL()); }
  rend.setPixelRatio(pr); rend.setSize(tam.x, tam.y, false); return M; }

/* foto de um objeto sozinho para a loja */
export function fotoObjeto(rend, env, obj, fundo = '#efe6d6', giro = .7, longe = 3.9) { const s = new THREE.Scene(), T = 200, cam = new THREE.PerspectiveCamera(26, 1, .05, 30), tam = rend.getSize(new THREE.Vector2()), pr = rend.getPixelRatio(), l = new THREE.DirectionalLight('#fff3dd', 2.6); s.environment = env; s.background = new THREE.Color(fundo); l.position.set(-2, 3, 3); s.add(l, new THREE.HemisphereLight('#fff', '#b08f78', 1.4), obj); obj.rotation.y = giro; obj.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(obj), c = b.getCenter(new THREE.Vector3()), r = b.getSize(new THREE.Vector3()).length() / 2; cam.position.set(c.x, c.y + r * .7, c.z + r * longe); cam.lookAt(c); rend.setPixelRatio(1); rend.setSize(T, T, false); rend.setScissorTest(false); rend.setViewport(0, 0, T, T); rend.render(s, cam); const u = document.createElement('canvas'); u.width = u.height = T; u.getContext('2d').drawImage(rend.domElement, 0, 0); s.remove(obj); rend.setPixelRatio(pr); rend.setSize(tam.x, tam.y, false); return u.toDataURL(); }
