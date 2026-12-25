/* TEXTURAS: tudo pintado na hora, sem baixar imagem.
   ARR é uma pilha de texturas (reboco, telha, madeira...). Cada vértice diz qual delas usa,
   e o material projeta pelo espaço 3D: prédio, carro e roupa saem todos com relevo de verdade. */
import * as THREE from 'three';
export const T = { liso: 0, reboco: 1, telha: 2, madeira: 3, folha: 4, lata: 5, tijolo: 6, concreto: 7, pano: 8, cabelo: 9, ladrilho: 10, terra: 11, asfalto: 12, vidro: 13, cromo: 14, pele: 15 };
/* tamanho em metros de uma repetição, força do relevo, aspereza, metal */
const DADO = [[2, .004, .8, 0], [3.2, .02, .92, 0], [1.3, .075, .8, 0], [1.1, .012, .7, 0], [.9, .07, .85, 0], [3, .0015, .32, 0], [1.15, .02, .9, 0], [2.2, .014, .95, 0], [.16, .0035, .95, 0], [.3, .012, .55, 0], [1.2, .012, .85, 0], [4, .05, 1, 0], [2.4, .018, .93, 0], [3, 0, .08, .1], [1, 0, .22, 1], [.4, .0015, .62, 0]];
const N = 512, tab = new Float32Array(65536); let s0 = 99; for (let i = 0; i < 65536; i++) tab[i] = (s0 = (s0 * 16807) % 2147483647) / 2147483647;
const h2 = (x, y, k = 0) => tab[(x * 157 + y * 7919 + k * 31337) & 65535];
const no = (u, v, p, q = p, k = 0) => { const x = u * p, y = v * q, i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = i % p, b = (i + 1) % p, c = j % q, d = (j + 1) % q, w = h2(a, c, k), e = h2(b, c, k), r = h2(a, d, k), t = h2(b, d, k); return w + (e - w) * f + (r - w) * g + (w - e - r + t) * f * g; };
const fb = (u, v, p, k = 0) => no(u, v, p, p, k) * .55 + no(u, v, p * 2, p * 2, k + 1) * .28 + no(u, v, p * 4, p * 4, k + 2) * .17;
const st = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, fr = x => x - Math.floor(x);
/* cada uma devolve [r, g, b, altura], com 0,5 = cor sem mudança */
const PINTA = [
  (u, v) => { const n = fb(u, v, 8); return [.47 + n * .06, .47 + n * .06, .47 + n * .06, n]; },
  (u, v) => { const a = fb(u, v, 5), g = no(u, v, 170, 170, 9), esc = no(u, v, 40, 3, 4) * no(u, v, 7, 2, 5), cai = st(.62, .66, fb(u, v, 4, 20)), t = .4 + a * .17 + g * .05 - esc * .13; return [t + cai * .07, t + cai * .055, t + cai * .03, a * .35 + g * .25 - cai * .3 + .3]; },
  (u, v) => { const C = 5, R = 4, r = Math.floor(v * R), y = fr(v * R), x = u * C, c = Math.floor(x), f = fr(x) * 2 - 1, p = Math.sqrt(Math.max(0, 1 - f * f)), k = h2(c, r, 3), n = fb(u, v, 24), so = st(0, .13, y), t = (.27 + p * .2 + k * .13 + n * .1) * (.45 + .55 * so); return [t * 1.06, t, t * .94, p * .75 + (1 - y) * .25]; },
  (u, v) => { const P = 5, x = u * P, c = Math.floor(x), f = fr(x), vao = st(0, .035, f) * st(0, .035, 1 - f), k = h2(c, 1, 7), g = no(u, fr(v + k), 90, 4, 11), g2 = no(u, fr(v + k * .5), 24, 2, 12), t = (.33 + k * .1 + g * .12 + g2 * .1) * (.45 + .55 * vao); return [t * 1.04, t, t * .93, vao * .7 + g * .3]; },
  (u, v) => { let m = 0, c = 0; for (let k = 0; k < 3; k++) { const P = 9 + k * 4, x = u * P, y = v * P, i = Math.floor(x), j = Math.floor(y); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const X = (i + a + P) % P, Y = (j + b + P) % P, an = h2(X, Y, k) * 6.28, dx = x - i - a - h2(X, Y, k + 5), dy = y - j - b - h2(X, Y, k + 9), p = dx * Math.cos(an) + dy * Math.sin(an), q = -dx * Math.sin(an) + dy * Math.cos(an), e = 1 - (p * p * 1.6 + q * q * 7); if (e > 0) { const h = Math.sqrt(e) * .6 + h2(X, Y, k + 13) * .4 - Math.exp(-Math.abs(q) * 40) * .1; if (h > m) { m = h; c = h2(X, Y, k + 17); } } } } const t = .16 + m * .38 + c * .08; return [t * (.9 + c * .25), t, t * .8, m]; },
  (u, v) => { const n = fb(u, v, 6), p = no(u, v, 60, 60, 8); const t = .47 + n * .06 - st(.86, .9, p) * .05; return [t, t, t, n]; },
  (u, v) => { const R = 9, r = Math.floor(v * R), x = u * 4 + (r % 2) * .5, c = Math.floor(x) % 4, f = fr(x), y = fr(v * R), j = st(.015, .05, f) * st(.015, .05, 1 - f) * st(.05, .14, y) * st(.05, .14, 1 - y), k = h2(c, r, 2), n = fb(u, v, 32), t = .34 + k * .15 + n * .12; return [t * j + .52 * (1 - j), t * j + .5 * (1 - j), t * j + .47 * (1 - j), j * .75 + n * .25]; },
  (u, v) => { const n = fb(u, v, 6), g = no(u, v, 128, 128, 3), po = st(.88, .93, no(u, v, 70, 70, 6)), t = .4 + n * .15 + g * .05 - po * .14; return [t, t, t * .985, n * .4 + g * .3 - po * .4 + .3]; },
  (u, v) => { const a = Math.sin(u * 6.2832 * 20), b = Math.sin(v * 6.2832 * 20), w = a * b > 0 ? Math.abs(a) : Math.abs(b), t = .43 + w * .07; return [t, t, t, w]; },
  (u, v) => { const w = u + Math.sin(v * 6.2832) * .02 + 1, g = no(fr(w), v, 60, 3, 2), h = no(fr(w), v, 18, 2, 3), t = .32 + g * .2 + h * .14; return [t, t, t, g * .6 + h * .4]; },
  (u, v) => { const P = 4, x = fr(u * P), y = fr(v * P), i = Math.floor(u * P), j = Math.floor(v * P), l = st(.01, .04, x) * st(.01, .04, 1 - x) * st(.01, .04, y) * st(.01, .04, 1 - y), k = h2(i, j, 4), sul = (i + j) % 2 ? Math.abs(Math.sin(x * 12.566)) : Math.abs(Math.sin(y * 12.566)), n = fb(u, v, 20), t = (.37 + k * .07 + n * .13) * (.5 + .5 * l) * (.93 + .07 * sul); return [t, t, t * .97, l * .7 + sul * .15 + n * .15]; },
  (u, v) => { const n = fb(u, v, 5), g = fb(u, v, 40, 6), p = st(.8, .86, no(u, v, 46, 46, 14)), t = .36 + n * .16 + g * .1 + p * .1; return [t, t * .985, t * .96, n * .5 + g * .25 + p * .3]; },
  (u, v) => { const g = no(u, v, 190, 190, 1), m = no(u, v, 95, 95, 2), n = fb(u, v, 4), pe = st(.8, .92, no(u, v, 128, 128, 5)); const t = .22 + g * .2 + m * .16 + n * .14 + pe * .24; return [t, t, t, g * .45 + m * .4 + pe * .2]; },
  () => [.5, .5, .5, .5], () => [.5, .5, .5, .5],
  (u, v) => { const n = fb(u, v, 6), g = no(u, v, 120, 120, 3), t = .475 + n * .035 + g * .015; return [t * 1.01, t, t * .99, g]; }
];
export function criaPilha() {
  const d = new Uint8Array(N * N * 4 * PINTA.length); let k = 0; const b = v => Math.max(0, Math.min(255, v * 255));
  for (const f of PINTA) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = f(i / N, j / N); d[k++] = b(q[0]); d[k++] = b(q[1]); d[k++] = b(q[2]); d[k++] = b(q[3]); }
  const t = new THREE.DataArrayTexture(d, N, N, PINTA.length); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
/* o material de quase tudo. Precisa do atributo "tipo" em cada vértice */
export function comRelevo(op, pilha) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...op }), dado = DADO.map(q => new THREE.Vector4(...q));
  m.onBeforeCompile = s => {
    s.uniforms.pilha = { value: pilha }; s.uniforms.dado = { value: dado };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float tipo;varying float vT;varying vec3 vP,vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvT=tipo;vP=position;vNo=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
precision highp sampler2DArray;uniform sampler2DArray pilha;uniform vec4 dado[16];varying float vT;varying vec3 vP,vNo;vec4 oD;vec3 oUV;vec2 oX,oY;vec4 oS;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{int k=int(vT+.5);oD=dado[k];vec3 n=normalize(vNo),a=abs(n),dx=dFdx(vP),dy=dFdy(vP);vec2 u,ux,uy;
if(k==2&&a.y<.98&&a.y>.15){vec2 h=normalize(n.xz),q=vec2(-h.y,h.x);float e=-1./max(a.y,.2);u=vec2(dot(vP.xz,q),dot(vP.xz,h)*e);ux=vec2(dot(dx.xz,q),dot(dx.xz,h)*e);uy=vec2(dot(dy.xz,q),dot(dy.xz,h)*e);}
else if(a.y>a.x&&a.y>a.z){u=vP.xz;ux=dx.xz;uy=dy.xz;}else if(a.x>a.z){u=vP.zy;ux=dx.zy;uy=dy.zy;}else{u=vP.xy;ux=dx.xy;uy=dy.xy;}
u/=oD.x;oX=ux/oD.x;oY=uy/oD.x;oUV=vec3(u,float(k));oS=textureGrad(pilha,oUV,oX,oY);diffuseColor.rgb*=oS.rgb*2.;
if(k==1||k==7||k==11||k==12){float g=textureGrad(pilha,vec3(u*.13,1.),oX*.13,oY*.13).a;diffuseColor.rgb*=.72+g*.56;}}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(oD.z+(.5-oS.a)*.15*step(.3,oD.z),.05,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=oD.w;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float bx=(textureGrad(pilha,oUV+vec3(oX,0.),oX,oY).a-oS.a)*oD.y,by=(textureGrad(pilha,oUV+vec3(oY,0.),oX,oY).a-oS.a)*oD.y;
vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1)*faceDirection;vec3 gr=sign(det)*(bx*r1+by*r2);normal=normalize(abs(det)*normal-gr);}`);
  };
  return m;
}
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const tx = (c, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/* folhas em cartõezinhos: a copa fica fofa, com luz passando */
export function cachoFolhas() { const [c, g] = tela(256, 256); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 95; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 92, x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d, l = 20 + r() * 15, t = 105 + i * 1.35 + r() * 24; g.save(); g.translate(x, y); g.rotate(a + r() * 1.6 - .8); g.fillStyle = `rgb(${t * .92 | 0},${t | 0},${t * .74 | 0})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .55, l, 0); g.quadraticCurveTo(0, l * .55, -l, 0); g.fill(); g.strokeStyle = `rgba(255,255,220,.3)`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-l * .9, 0); g.lineTo(l * .9, 0); g.stroke(); g.restore(); }
  return tx(c); }

/* a bola: dente de leite de verdade, com risco azul, estrela vermelha e marca de rua */
export function bola() { const [c, g] = tela(1024, 512), [d, h] = tela(1024, 512); g.fillStyle = '#fbf3df'; g.fillRect(0, 0, 1024, 512); h.fillStyle = '#999'; h.fillRect(0, 0, 1024, 512);
  const faixa = (y, w, cor) => { g.strokeStyle = cor; g.lineWidth = w; h.strokeStyle = '#444'; h.lineWidth = w * .7; for (const q of [g, h]) { q.beginPath(); for (let x = 0; x <= 1024; x += 8) q.lineTo(x, y + Math.sin(x / 1024 * 6.2832 * 3) * 34); q.stroke(); } };
  faixa(150, 26, '#1f5fd0'); faixa(362, 26, '#1f5fd0'); faixa(150, 5, '#ffffff'); faixa(362, 5, '#ffffff');
  for (let i = 0; i < 6; i++) { const x = 85 + i * 171, y = 256 + (i % 2 ? 18 : -18); g.fillStyle = '#df3427'; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 22 : 52, a = k * .6283 - 1.5708; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); g.strokeStyle = '#8f1d1a'; g.lineWidth = 3; g.stroke(); }
  for (const y of [0, 458]) { g.fillStyle = '#ffc93c'; g.fillRect(0, y, 1024, 54); g.fillStyle = '#df3427'; for (let i = 0; i < 12; i += 2) g.fillRect(i * 85.33, y, 85.33, 54); }
  g.fillStyle = '#3a3040'; g.beginPath(); g.ellipse(512, 70, 12, 9, 0, 0, 7); g.fill(); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 420; i++) { g.strokeStyle = `rgba(80,62,58,${r() * .2})`; g.lineWidth = 1 + r() * 2; const x = r() * 1024, y = r() * 512, a = r() * 6.28, l = 5 + r() * 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  for (let i = 0; i < 16; i++) { const x = r() * 1024, y = r() * 512, R = 24 + r() * 60, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(110,84,66,.26)'); q.addColorStop(1, 'rgba(110,84,66,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
  return [tx(c), tx(d, false)]; }

/* camisa: frente em u = 0, costas em u = 0,5 */
export function camisa({ cor, escura, clara }, num, listra) { const [c, g] = tela(1024, 512); g.fillStyle = cor; g.fillRect(0, 0, 1024, 512);
  if (listra) { g.fillStyle = escura; for (let i = 0; i < 16; i += 2) g.fillRect(i * 64 - 16, 0, 32, 512); } else { g.fillStyle = clara; g.fillRect(0, 210, 1024, 56); g.fillStyle = escura; g.fillRect(0, 266, 1024, 14); g.fillRect(0, 196, 1024, 14); }
  g.fillStyle = clara; g.fillRect(0, 34, 1024, 20); g.fillStyle = escura; g.fillRect(0, 488, 1024, 24);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '900 250px "Londrina Solid",Impact,sans-serif'; g.lineWidth = 34; g.strokeStyle = escura; g.strokeText(num, 512, 262); g.fillStyle = '#fff'; g.fillText(num, 512, 262);
  for (const x of [70, 1094]) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 24, 112); g.lineTo(x + 24, 112); g.lineTo(x + 24, 150); g.quadraticCurveTo(x, 186, x - 24, 150); g.fill(); g.fillStyle = escura; g.font = '900 38px "Londrina Solid",Impact,sans-serif'; g.fillText('27', x, 140); }
  for (let i = 0; i < 26; i++) { const x = (i * 397) % 1024, y = 300 + (i * 71) % 190, q = g.createLinearGradient(x, 0, x + 44, 0); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(.5, 'rgba(0,0,0,.14)'); q.addColorStop(.6, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x + 22, y, 22, 90, .25 - (i % 5) * .12, 0, 7); g.fill(); }
  for (let y = 0; y < 512; y += 4) { g.fillStyle = 'rgba(0,0,0,.035)'; g.fillRect(0, y, 1024, 2); } return tx(c); }

export function rotulo(cor, i) { const [c, g] = tela(128, 128); g.fillStyle = cor; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#fff6e2'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.stroke(); g.fillStyle = '#fff6e2'; g.beginPath();
  if (i % 3 === 0) for (let k = 0; k < 10; k++) { const r = k % 2 ? 15 : 36, a = k * .6283 - 1.5708; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } else if (i % 3 === 1) { g.arc(64, 64, 20, 0, 7); for (let k = 0; k < 8; k++) { g.moveTo(64, 64); g.arc(64, 64, 36, k * .785, k * .785 + .3); } } else { g.moveTo(64, 26); g.quadraticCurveTo(108, 78, 64, 100); g.quadraticCurveTo(20, 78, 64, 26); } g.fill(); return tx(c); }

export function letreiro(t, cor, fundo, w, h, sub) { const [c, g] = tela(Math.round(w / h * 160), 160); g.fillStyle = fundo; g.fillRect(0, 0, c.width, 160); let f = sub ? 92 : 122; do { g.font = `900 ${f}px "Londrina Solid",Impact,sans-serif`; f -= 4; } while (g.measureText(t).width > c.width - 30 && f > 20); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillText(t, c.width / 2 + 4, (sub ? 60 : 84) + 4); g.fillStyle = cor; g.fillText(t, c.width / 2, sub ? 60 : 84); if (sub) { g.font = '400 44px "Londrina Solid",Impact,sans-serif'; g.fillText(sub, c.width / 2, 128); }
  for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(70,45,40,.1)'; g.fillRect((i * 131) % c.width, (i * 57) % 160, 2 + i % 9, 1 + i % 3); } return tx(c); }

/* decalque do chão: remendos, rachaduras, óleo, giz. L x C em metros */
export function decalque(L, C, px, LINHA, PONTAS) {
  const [c, g] = tela(Math.round(L * px), Math.round(C * px)); g.scale(px, px); g.translate(L / 2, C / 2); let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + r() * (b - a);
  const mancha = (x, y, R, cor, a) => { const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(${cor},${a})`); q.addColorStop(.6, `rgba(${cor},${a * .6})`); q.addColorStop(1, `rgba(${cor},0)`); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); };
  for (let i = 0; i < 70; i++) mancha(rr(-L / 2, L / 2), rr(-C / 2, C / 2), rr(.8, 3.4), i % 3 ? '28,20,36' : '214,178,140', rr(.05, .16));
  for (const x of [-L / 2, L / 2]) for (let y = -C / 2; y < C / 2; y += .8) mancha(x, y, rr(.5, 1.5), '176,132,92', .3);
  for (const [x, y, w, h] of [[-7.6, 11, 3.4, 2.2], [6.4, -13.4, 2.2, 4], [8, 7, 2.6, 1.6], [-8.2, -7, 1.8, 3.2]]) { g.fillStyle = 'rgba(38,33,46,.5)'; g.beginPath(); g.moveTo(x, y); for (let k = 0; k <= 20; k++) { const a = k / 20 * 4, e = Math.floor(a) % 4, f = a % 1, j = rr(-.06, .06); g.lineTo(x + (e === 0 ? f : e === 1 ? 1 : e === 2 ? 1 - f : 0) * w + j, y + (e === 0 ? 0 : e === 1 ? f : e === 2 ? 1 : 1 - f) * h + j); } g.fill(); g.strokeStyle = 'rgba(20,16,26,.55)'; g.lineWidth = .05; g.stroke(); }
  g.lineCap = g.lineJoin = 'round'; for (let i = 0; i < 26; i++) { let x = rr(-L / 2, L / 2), y = rr(-C / 2, C / 2), a = rr(0, 6.28); g.strokeStyle = `rgba(22,17,28,${rr(.35, .7)})`; const n = rr(6, 22) | 0; for (let j = 0; j < n; j++) { g.lineWidth = rr(.012, .045); g.beginPath(); g.moveTo(x, y); a += rr(-.7, .7); x += Math.cos(a) * .3; y += Math.sin(a) * .3; g.lineTo(x, y); g.stroke(); if (r() < .22) { g.lineWidth = .015; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a + 1) * .4, y + Math.sin(a + 1) * .4); g.stroke(); } } }
  for (const [x, y] of [[-9, 2.4], [8.6, -4.6]]) mancha(x, y, .8, '14,10,20', .3);
  /* tampa de bueiro */ g.save(); g.translate(7.4, 14.6); g.fillStyle = '#3d3944'; g.beginPath(); g.arc(0, 0, .62, 0, 7); g.fill(); g.strokeStyle = '#25212c'; g.lineWidth = .07; g.stroke(); g.lineWidth = .04; for (let k = -4; k < 5; k++) { g.beginPath(); g.moveTo(-.45, k * .11); g.lineTo(.45, k * .11); g.stroke(); } g.restore();
  /* giz grosso, em camadas falhadas */
  const giz = (pts, w) => { for (let n = 0; n < 5; n++) { const ox = rr(-.03, .03), oy = rr(-.03, .03); for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [x, y] = pts[i], m = Math.max(1, Math.hypot(x - a, y - b) / .12 | 0); for (let j = 0; j < m; j++) { if (r() < .07) continue; g.strokeStyle = `rgba(255,250,236,${rr(.25, .62)})`; g.lineWidth = w * rr(.3, .75); const p = t => [a + (x - a) * t + ox + rr(-.018, .018), b + (y - b) * t + oy + rr(-.018, .018)]; g.beginPath(); g.moveTo(...p(j / m)); g.lineTo(...p((j + 1) / m)); g.stroke(); } } }
    for (let i = 1; i < pts.length; i++) for (let k = 0; k < Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) * 22; k++) { const t = r(), a = rr(-w, w); g.fillStyle = `rgba(255,250,236,${rr(.1, .4)})`; g.fillRect(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t + a, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t + rr(-w, w), .025, .025); } };
  for (const q of [-1, 1]) giz([[-9.7, q * LINHA], [9.7, q * LINHA]], .17);
  for (let i = 0; i < 4; i++) { const [a, b] = PONTAS[i], [x, y] = PONTAS[i + 1], l = Math.hypot(x - a, y - b), ux = (x - a) / l * .52, uy = (y - b) / l * .52; giz([[a + ux, b + uy], [x - ux, y - uy]], .34); }
  for (const [x, y] of PONTAS) { const p = []; for (let k = 0; k <= 26; k++) p.push([x + Math.cos(k / 26 * 6.2832) * .5, y + Math.sin(k / 26 * 6.2832) * .5]); giz(p, .14); }
  /* desenhos de criança fora do jogo */ giz([[-9, 14.8], [-7.6, 14.8], [-7.6, 13.6], [-9, 13.6], [-9, 14.8]], .06); giz([[-9, 13.6], [-8.3, 12.8], [-7.6, 13.6]], .06); const sol = []; for (let k = 0; k <= 18; k++) sol.push([8.5 + Math.cos(k / 18 * 6.2832) * .45, 12.6 + Math.sin(k / 18 * 6.2832) * .45]); giz(sol, .06); for (let k = 0; k < 8; k++) giz([[8.5 + Math.cos(k * .785) * .6, 12.6 + Math.sin(k * .785) * .6], [8.5 + Math.cos(k * .785) * .9, 12.6 + Math.sin(k * .785) * .9]], .05);
  return tx(c);
}
