/* CONTROLES: transforma cada aparelho na mesma entrada.
   O controle do Wii (js/wii.js) entra aqui como mais um 'controle', com índice 201 a 204.
   teclado: teclado e mouse (só uma pessoa) · teclado1: teclado WASD · teclado2: teclado setas · controle: Xbox, PlayStation, Nintendo, genérico ou celular por QR code · toque: a própria tela */
import { padsWii } from './wii.js';
const { sin, cos, max, min, hypot, sign, abs } = Math;
export const teclas = new Set(); const mouse = { dx: 0, dy: 0, b: 0, w: 0 }; export const toque = { x: 0, y: 0, cx: 0, cy: 0, b: {} };
export const NOMES = { teclado: 'Teclado e mouse', teclado1: 'Teclado (W A S D)', teclado2: 'Teclado (setas)', controle: 'Controle', toque: 'Toque na tela' };
const JOGO = new Set(['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Quote', 'Slash']);
export function liga(tela, jogando) {
  addEventListener('keydown', e => { if (!jogando()) return; if (JOGO.has(e.code)) e.preventDefault(); teclas.add(e.code); }); addEventListener('keyup', e => teclas.delete(e.code)); addEventListener('blur', () => { teclas.clear(); mouse.b = 0; });
  addEventListener('mousemove', e => { if (jogando() && (document.pointerLockElement || e.buttons || !tela.trava)) { mouse.dx += max(-120, min(120, e.movementX)); mouse.dy += max(-120, min(120, e.movementY)); } }); tela.addEventListener('mousedown', e => { mouse.b |= 1 << e.button; }); addEventListener('mouseup', e => { mouse.b &= ~(1 << e.button); }); tela.addEventListener('contextmenu', e => e.preventDefault());
}
export const zeraMouse = () => { mouse.dx = mouse.dy = 0; };

/* ================= CONTROLES DE VIDEOGAME =================
   Todo controle sai daqui na ordem padrão: 0 embaixo, 1 direita, 2 esquerda, 3 cima, 4 e 5 ombros, 6 e 7 gatilhos, 8 select, 9 start, 10 e 11 alavancas, 12 a 15 direcional.
   Nos da Nintendo, 0 e 1 são trocados para o A confirmar e o B voltar. */
export const marca = g => g.virtual ? 'celular' : /054c|playstation|dualshock|dualsense|wireless controller/i.test(g.id) ? 'ps' : /057e|nintendo|switch|joy-?con|pro controller/i.test(g.id) ? 'nintendo' : /xbox|045e|xinput/i.test(g.id) ? 'xbox' : 'generico';
const MARCAS = { ps: 'PlayStation', nintendo: 'Nintendo', xbox: 'Xbox', generico: 'Controle genérico' };
export const FACE = { xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu'], ps: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options'], nintendo: ['A', 'B', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '−', '+'], generico: ['1', '2', '3', '4', 'L1', 'R1', 'L2', 'R2', 'Select', 'Start'], wii: ['A', 'B', '', '', 'C', '1', '−', 'B', '−', '+'], celular: ['Pula', 'Volta', '', '', 'Corre', 'Câmera', 'Placar', 'Taco', '', 'Pausa'] };
/* quando o navegador não reconhece o controle, ele entrega os botões na ordem da fábrica */
const CRU = { ps: { b: [1, 2, 0, 3], c: [2, 5] }, generico: { b: [2, 1, 3, 0] }, nintendo: { b: [0, 1, 2, 3], c: [2, 3] }, xbox: { b: [0, 1, 2, 3, 4, 5, -1, -1, 6, 7, 9, 10], c: [3, 4], g: [2, 5] } };
let gravados = {}; try { gravados = JSON.parse(localStorage.getItem('taco-betis-botoes')) || {}; } catch {}
export const temMapa = g => !!gravados[g?.id]; export function gravaMapa(id, m) { if (m) gravados[id] = m; else delete gravados[id]; try { localStorage.setItem('taco-betis-botoes', JSON.stringify(gravados)); } catch {} }
const crus = () => { try { return [...navigator.getGamepads?.() || []].filter(g => g && g.connected && g.buttons.length >= 4); } catch { return []; } }, val = (g, i) => { const b = g.buttons[i]; return b ? max(b.value || 0, b.pressed ? 1 : 0) : 0; };
export const virtuais = new Map(); /* celulares: índice 101 a 104 */
function normal(g) {
  const m = marca(g), pad = g.mapping === 'standard', T = pad ? { c: [2, 3] } : CRU[m] || CRU.generico, meu = gravados[g.id], b = [], ax = g.axes;
  for (let i = 0; i < 16; i++) { const r = pad ? i : T.b?.[i] ?? (i < 12 ? i : g.buttons.length >= 16 ? i : -1); b[i] = r < 0 ? 0 : val(g, r); }
  if (T.g) { b[6] = max(0, ax[T.g[0]] || 0); b[7] = max(0, ax[T.g[1]] || 0); }
  if (!pad) { const h = ax[9]; if (h !== undefined && abs(h) <= 1.01 && h !== 0) { const k = Math.round((h + 1) * 3.5); if (abs((h + 1) * 3.5 - k) < .12) { b[12] = +(k === 7 || k < 2); b[15] = +(k > 0 && k < 4); b[13] = +(k > 2 && k < 6); b[14] = +(k > 4); } } else if (m === 'xbox' && ax.length >= 8) { b[14] = +(ax[6] < -.5); b[15] = +(ax[6] > .5); b[12] = +(ax[7] < -.5); b[13] = +(ax[7] > .5); } }
  if (m === 'nintendo') [b[0], b[1]] = [b[1], b[0]];
  let c = T.c || (ax.length >= 6 ? [2, 5] : [2, 3]), cx = ax[c[0]], cy = ax[c[1]];
  if (meu) { for (const k in meu) { const q = meu[k], v = 'b' in q ? val(g, q.b) : max(0, (ax[q.e] - q.z) * q.s); if (k === 'cx') cx = 'e' in q ? (ax[q.e] - q.z) * q.s : 0; else if (k === 'cy') cy = 'e' in q ? (ax[q.e] - q.z) * q.s : 0; else b[k] = v; } }
  return { index: g.index, id: g.id, marca: m, cru: g, axes: [ax[0] || 0, ax[1] || 0, cx || 0, cy || 0], buttons: b.map(value => ({ value })), semCam: cx === undefined };
}
export const pads = () => [...crus().map(normal), ...virtuais.values(), ...padsWii()];
export const nomePad = p => p.virtual || p.wii ? p.id : `${MARCAS[p.marca]} ${p.index + 1}`;
/* o que está apertado agora, para a tela de configurar: { b } botão ou { e, s, z } eixo */
export const cruDe = i => crus().find(g => g.index === i), repouso = i => [...(cruDe(i)?.axes || [])];
export function apertado(i, rep, soEixo) { const g = cruDe(i); if (!g) return null; if (!soEixo) for (let k = 0; k < g.buttons.length; k++) if (val(g, k) > .5) return { b: k }; for (let k = 2; k < g.axes.length; k++) { const v = g.axes[k] - (rep[k] || 0); if (abs(v) > .6) return { e: k, s: sign(v), z: rep[k] || 0 }; } return null; }
export function treme(h, f, ms) { if (h.tipo !== 'controle') return; const p = pads().find(q => q.index === h.idx); if (p?.wii) p.wii.treme(ms); else if (p?.virtual) p.treme?.(ms); else try { p?.cru.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: f, weakMagnitude: f }); } catch {} }
/* nome do botão i no aparelho da pessoa. 'pega' é o de agarrar a bola */
export function rotulo(h, i) { if (i === 'pega') { if (h.tipo === 'teclado') return 'E ou o botão direito'; const p = h.tipo === 'controle' && pads().find(q => q.index === h.idx); return rotulo(h, p && !p.virtual && !p.wii ? 2 : 7); } if (h.tipo === 'controle') { const p = pads().find(q => q.index === h.idx), g = p && gravados[p.id]?.[i]; return g ? 'b' in g ? `botão ${g.b + 1}` : 'gatilho' : FACE[p?.marca || 'generico'][i]; } return ({ teclado: { 0: 'Espaço', 4: 'Shift', 7: 'o botão do mouse' }, teclado1: { 0: 'Espaço', 4: 'Shift', 7: 'F' }, teclado2: { 0: 'Ctrl', 4: 'Shift', 7: 'Enter' }, toque: { 0: 'Pula', 4: 'Corre', 7: 'o botão grande' } }[h.tipo] || {})[i] || ''; }

const morta = (x, y) => { const l = hypot(x, y); if (l < .16) return [0, 0]; const k = min(1, (l - .16) / .8) / l; return [x * k, y * k]; }, T = (...c) => c.some(x => teclas.has(x));
/* controle do Wii. j.bate: está com o taco agora. Com o taco, apontar não gira a câmera, senão cada balanço viraria a tela */
function leWii(j, i, w, dt) {
  /* A corre sozinho para o lugar certo (j.vai, em jogo.js): ninguém precisa achar as setas segurando um taco */
  const b = w.botoes, n = w.nunchuk, mexe = w.temMotion, g = w.tiraGolpe(), x = max(-1, min(1, (n?.x || 0) + !!b.dir - !!b.esq)), y = max(-1, min(1, -(n?.y || 0) + !!b.baixo - !!b.cima)); let gx = 0, gy = 0;
  j.auto = j.bate || !n || !mexe; i.wii = true; j.vai = !!b.a; i.tiro = !!b.b; i.pega = !!b.b || !!n?.z; i.pulo = false; i.desl = n ? !!n.c : hypot(x, y) > .3; j.tab = !!b.menos; j.vBt = !!b.um;
  if (b.dois && !j.doisA) { w.centro(); j.centrou = true; } j.doisA = !!b.dois;
  if (mexe && !j.bate) { if (j.mw === w && w.vel < 220) { gx = (w.mira.x - j.mx0) * .028; gy = -(w.mira.y - j.my0) * .02; } j.mw = w; j.mx0 = w.mira.x; j.my0 = w.mira.y; if (abs(gx) > .5) gx = 0;
    /* guarda para onde olhava um instante atrás: o balanço do arremesso não estraga a mira */ (j.olhou ||= []).push([j.cam.r, j.cam.p]); if (j.olhou.length > 14) j.olhou.shift(); if (g) [j.cam.r, j.cam.p] = j.olhou[0]; } else j.mw = null;
  if (g) { j.gT = .14; j.gF = g.forca; j.gUlt = g; } if (j.gT > 0) { j.gT -= dt; i.golpe = j.gF; }
  return [x, y, gx, gy];
}
/* enche j.e.inp e gira a câmera. sens: 0,4 a 2. j.auto: sem jeito de olhar em volta, então a câmera ajuda mais */
export function le(j, dt, sens, inverte, setasLivres) {
  const i = j.e.inp, c = j.cam; let x = 0, y = 0, gx = 0, gy = 0; const iv = inverte ? -1 : 1, nivela = () => { gy = (.1 - c.p) * dt * 2 / sens * iv; }; j.auto = false; j.wii = null; i.golpe = 0; i.wii = false;
  if (j.tipo === 'teclado') { x = T('KeyD') - T('KeyA'); y = T('KeyS') - T('KeyW'); if (setasLivres) { gx = (T('ArrowRight') - T('ArrowLeft')) * 2.4 * dt; gy = (T('ArrowDown') - T('ArrowUp')) * 1.5 * dt; } gx += mouse.dx * .0024; gy += mouse.dy * .0021; zeraMouse(); i.tiro = !!(mouse.b & 1) || T('KeyJ'); i.pega = !!(mouse.b & 4) || T('KeyE'); i.desl = T('ShiftLeft'); j.tab = T('Tab'); j.vBt = T('KeyV'); i.pulo = T('Space'); }
  else if (j.tipo === 'teclado1') { j.auto = true; x = T('KeyD') - T('KeyA'); y = T('KeyS') - T('KeyW'); gx = (T('KeyE') - T('KeyQ')) * 2.5 * dt; i.tiro = i.pega = T('KeyF', 'KeyJ'); i.desl = T('ShiftLeft'); i.pulo = T('Space'); j.tab = T('Tab'); j.vBt = T('KeyV'); nivela(); }
  else if (j.tipo === 'teclado2') { j.auto = true; y = T('ArrowDown') - T('ArrowUp'); gx = (T('ArrowRight') - T('ArrowLeft')) * 2.5 * dt; i.tiro = i.pega = T('Enter', 'NumpadEnter', 'Numpad0'); i.desl = T('ShiftRight', 'NumpadDecimal', 'NumpadComma'); i.pulo = T('ControlRight', 'Numpad1', 'Slash', 'IntlRo'); j.tab = T('Tab'); j.vBt = T('KeyN', 'Numpad6'); nivela(); }
  else if (j.tipo === 'controle') { const p = pads().find(q => q.index === j.idx); j.sumiu = !p; if (!p) i.tiro = i.desl = i.pulo = i.pega = false; if (p?.wii) { const w = p.wii; j.wii = w; [x, y, gx, gy] = leWii(j, i, w, dt); if (j.auto) nivela(); } else if (p) { const b = k => (p.buttons[k]?.value || 0) > .35; [x, y] = morta(p.axes[0], p.axes[1]); x = max(-1, min(1, x + b(15) - b(14))); y = max(-1, min(1, y + b(13) - b(12))); const f = j.gruda ? .55 : 1; if (p.virtual) { gx = p.gx * .0062 * f; gy = p.gy * .005 * f; p.gx = p.gy = 0; } else { const [a, d] = morta(p.axes[2], p.axes[3]); gx = a * (.4 + .6 * abs(a)) * 3.5 * dt * f; gy = d * (.4 + .6 * abs(d)) * 2.2 * dt * f; if (p.semCam) { j.auto = true; nivela(); } } i.tiro = b(7) || b(2); i.pega = b(2) || !!p.virtual && b(7); i.desl = b(4) || b(1); i.pulo = b(0); j.tab = b(6) || b(8); j.vBt = b(5) || b(11); } }
  else { x = toque.x; y = toque.y; gx = toque.cx * .0062; gy = toque.cy * .005; toque.cx = toque.cy = 0; const b = toque.b; i.tiro = i.pega = !!b.tiro; i.desl = !!b.desl; i.pulo = !!b.pulo; j.tab = !!b.tab; }
  c.r -= gx * sens; c.p = max(-.75, min(1.1, c.p + gy * sens * iv)); const s = sin(c.r), k = cos(c.r); i.mx = -y * s - x * k; i.mz = -y * k + x * s; j.mexeu = abs(gx) + (j.auto ? 0 : abs(gy)) > .0005;
}
export function ligaToque(el) {
  const vara = el.querySelector('.vara'), pino = vara.firstElementChild; let id = null, ox = 0, oy = 0; const cam = new Map();
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; e.preventDefault(); const b = e.target.closest('button')?.dataset.b; el.setPointerCapture?.(e.pointerId); if (b) { toque.b[b] = true; cam.set(e.pointerId, { x: e.clientX, y: e.clientY, b }); } else if (id === null && e.clientX - el.getBoundingClientRect().left < el.clientWidth * .42) { const r = el.getBoundingClientRect(); id = e.pointerId; ox = e.clientX; oy = e.clientY; vara.style.left = ox - r.left + 'px'; vara.style.top = oy - r.top + 'px'; vara.style.opacity = 1; } else cam.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  el.addEventListener('pointermove', e => { if (e.pointerId === id) { let x = (e.clientX - ox) / 52, y = (e.clientY - oy) / 52; const l = hypot(x, y); if (l > 1) { x /= l; y /= l; } toque.x = abs(x) < .12 ? 0 : x; toque.y = abs(y) < .12 ? 0 : y; pino.style.transform = `translate(${x * 40}px,${y * 40}px)`; } else { const c = cam.get(e.pointerId); if (c) { toque.cx += e.clientX - c.x; toque.cy += e.clientY - c.y; c.x = e.clientX; c.y = e.clientY; } } });
  const fim = e => { if (e.pointerId === id) { id = null; toque.x = toque.y = 0; pino.style.transform = ''; vara.style.opacity = ''; } else { const c = cam.get(e.pointerId); if (c?.b) toque.b[c.b] = false; cam.delete(e.pointerId); } }; el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
}
