/* REDE: liga os aparelhos direto um no outro (WebRTC, pela biblioteca PeerJS, que está em js/lib).
   Quem abre a sala é o "dono"; entram nela celulares virando controle e jogadores online. O servidor público do PeerJS só apresenta os dois lados.
   As mensagens são JSON pequenos: { t: tipo, ... }. */
const PREFIXO = 'tacobetis27-'; let lib = null;
const biblioteca = () => lib ||= new Promise((ok, nao) => { if (globalThis.Peer) return ok(); const s = document.createElement('script'); s.src = new URL('lib/peerjs.min.js', import.meta.url); s.onload = ok; s.onerror = () => { lib = null; nao(new Error('biblioteca')); }; document.head.append(s); });
export const sorteia = () => String(Math.floor(Math.random() * 90000) + 10000);
const prazo = (p, ms) => Promise.race([p, new Promise((_, nao) => setTimeout(() => nao(new Error('tempo')), ms))]);

/* para testar num computador só: ?canal=1 troca a internet por abas do mesmo navegador */
const local = () => globalThis.__canal || new URLSearchParams(location.search).has('canal');
function abaDono(cod, h) { const c = new BroadcastChannel(PREFIXO + cod), eu = 'dono'; c.onmessage = ({ data: d }) => { if (d.para !== eu) return; if (d.tipo === 'oi') { c.postMessage({ para: d.de, tipo: 'ola' }); h.entrou(d.de, d.dados); } else if (d.tipo === 'tchau') h.saiu(d.de); else h.chegou(d.de, d.m); }; return { codigo: cod, manda: (id, m) => c.postMessage({ para: id, m }), expulsa: id => c.postMessage({ para: id, tipo: 'tchau' }), fecha: () => c.close() }; }
function abaVisita(cod, dados, h, ms = 2500) { const c = new BroadcastChannel(PREFIXO + cod), eu = 'v' + Math.random().toString(36).slice(2); return new Promise((ok, nao) => { const t = setTimeout(() => { c.close(); nao(new Error('sala')); }, ms); c.onmessage = ({ data: d }) => { if (d.para !== eu) return; if (d.tipo === 'ola') { clearTimeout(t); ok({ manda: m => c.postMessage({ para: 'dono', de: eu, m }), fecha: () => { c.postMessage({ para: 'dono', de: eu, tipo: 'tchau' }); c.close(); } }); } else if (d.tipo === 'tchau') h.caiu(); else h.chegou(d.m); }; c.postMessage({ para: 'dono', de: eu, tipo: 'oi', dados }); addEventListener('pagehide', () => { try { c.postMessage({ para: 'dono', de: eu, tipo: 'tchau' }); } catch {} }); }); }

const ocupado = cod => abaVisita(cod, { tipo: 'espia' }, { chegou() {}, caiu() {} }, 160).then(l => { l.fecha(); return true; }, () => false);
/* sinal de vida: os dois lados mandam um "~" a cada 2 s. Ficou 12 s sem ouvir nada, considera que caiu */
function vigia(c, caiu) { let visto = performance.now(), antes = visto; const t = setInterval(() => { const a = performance.now(); if (a - antes > 5000) visto = a; antes = a; if (a - visto > 12000) { clearInterval(t); return caiu(); } if (c.open) c.send({ t: '~' }); }, 2000); return { ouviu: () => { visto = performance.now(); }, para: () => clearInterval(t) }; }
/* h: { entrou(id, dados), chegou(id, msg), saiu(id) } */
/* fixo: o código tem que ser esse mesmo (salas públicas) */
export async function abreSala(h, cod = sorteia(), vez = 0, fixo = false) {
  if (local()) { if (await ocupado(cod)) { if (fixo) throw Object.assign(new Error('ocupada'), { type: 'unavailable-id' }); cod = sorteia(); } return abaDono(cod, h); } await prazo(biblioteca(), 12000); const peer = new Peer(PREFIXO + cod), linhas = new Map();
  try { await prazo(new Promise((ok, nao) => { peer.on('open', ok); peer.on('error', nao); }), 12000); } catch (e) { peer.destroy(); if (e.type === 'unavailable-id' && vez < 4 && !fixo) return abreSala(h, sorteia(), vez + 1); throw e; }
  peer.on('connection', c => { let v = null; const vive = () => { v?.para(); if (linhas.delete(c.peer)) h.saiu(c.peer); }; c.on('open', () => { linhas.set(c.peer, c); v = vigia(c, () => { c.close(); vive(); }); h.entrou(c.peer, c.metadata || {}); }); c.on('data', m => { v?.ouviu(); if (m?.t !== '~') h.chegou(c.peer, m); }); c.on('close', vive); c.on('error', vive); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') vive(); }); });
  peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => { try { peer.reconnect(); } catch {} }, 1500); }); peer.on('error', e => console.warn('rede', e.type));
  addEventListener('pagehide', () => peer.destroy());
  /* quadro de jogo é descartável: se a fila encheu, pula em vez de atrasar */
  return { codigo: cod, manda: (id, m, folga) => { const c = linhas.get(id); if (!c?.open || folga && (c.dataChannel?.bufferedAmount || 0) > 40000) return; c.send(m); }, expulsa: id => linhas.get(id)?.close(), fecha: () => peer.destroy() };
}
/* h: { chegou(msg), caiu() } */
export async function entraNaSala(cod, dados, h) {
  if (local()) return abaVisita(cod, dados, h); await prazo(biblioteca(), 12000); const peer = new Peer(); let viva = false;
  try { await prazo(new Promise((ok, nao) => { peer.on('open', ok); peer.on('error', nao); }), 12000); const c = peer.connect(PREFIXO + cod, { metadata: dados, reliable: true, serialization: 'json' });
    await prazo(new Promise((ok, nao) => { c.on('open', ok); c.on('error', nao); peer.on('error', nao); }), 14000); viva = true; const cai = () => { if (viva) { viva = false; v.para(); peer.destroy(); h.caiu(); } }, v = vigia(c, cai); addEventListener('pagehide', () => peer.destroy()); c.on('data', m => { v.ouviu(); if (m?.t !== '~') h.chegou(m); }); c.on('close', cai); c.on('error', cai); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'closed') cai(); });
    return { manda: m => { if (c.open) c.send(m); }, fecha: () => { viva = false; v.para(); c.close(); setTimeout(() => peer.destroy(), 200); } };
  } catch (e) { peer.destroy(); throw e; }
}
/* o visualizador de artefatos não deixa abrir conexão entre aparelhos; num site normal, como o GitHub Pages, deixa */
export const podeConectar = () => local() || !!globalThis.RTCPeerConnection && !/(^|\.)(claudeusercontent|claude|claudemcpcontent)\.(com|ai|site)$/.test(location.hostname) && self.origin !== 'null' && location.protocol !== 'file:';
export async function desenhaQR(alvo, texto) { if (!globalThis.qrcode) await new Promise((ok, nao) => { const s = document.createElement('script'); s.src = new URL('lib/qrcode.js', import.meta.url); s.onload = ok; s.onerror = nao; document.head.append(s); }); const q = qrcode(0, 'M'); q.addData(texto); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 3} ${y + 3}h1v1h-1z`; alvo.innerHTML = `<svg viewBox="0 0 ${n + 6} ${n + 6}" role="img" aria-label="QR code do controle"><path fill="#fff" d="M0 0h${n + 6}v${n + 6}H0z"/><path fill="#1d1229" d="${d}"/></svg>`; }

/* ---- salas públicas: um número fixo de endereços conhecidos. Quem cria ocupa o primeiro livre; quem procura bate em todas as portas ---- */
const PUBLICAS = Array.from({ length: 12 }, (_, i) => 'aberta' + (i + 1));
export async function abrePublica(h) { for (const c of PUBLICAS) try { return await abreSala(h, c, 0, true); } catch (e) { if (e.type !== 'unavailable-id') throw e; } throw new Error('cheias'); }
/* devolve [{ codigo, ...info }] das salas que responderam */
export async function procuraPublicas(ms = 5000) {
  const achadas = []; if (local()) { await Promise.all(PUBLICAS.map(c => new Promise(async ok => { try { const l = await abaVisita(c, { tipo: 'espia' }, { chegou: m => { if (m.t === 'info') achadas.push({ ...m, codigo: c }); l.fecha(); ok(); }, caiu: ok }, 400); setTimeout(ok, 500); } catch { ok(); } }))); return achadas; }
  await prazo(biblioteca(), 12000); const peer = new Peer(); try { await prazo(new Promise((ok, nao) => { peer.on('open', ok); peer.on('error', nao); }), 12000); let faltam = PUBLICAS.length, acaba; const fim = new Promise(r => { acaba = r; }), menos = () => { if (--faltam <= 0) acaba(); }; peer.on('error', e => { if (e.type === 'peer-unavailable') menos(); });
    for (const c of PUBLICAS) { const l = peer.connect(PREFIXO + c, { metadata: { tipo: 'espia' }, reliable: true, serialization: 'json' }); l.on('data', m => { if (m?.t === 'info') { achadas.push({ ...m, codigo: c }); menos(); } l.close(); }); } await Promise.race([fim, new Promise(r => setTimeout(r, ms))]); } finally { peer.destroy(); } return achadas;
}
